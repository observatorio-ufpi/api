/* Remove os relatórios municipais duplicados (22 municípios, 365 pares município+ano,
   2006–2023) que vieram do banco de produção.

   Por quê: o site exibe a cópia de id MAIOR (B) — findMany sem orderBy —, mas as
   primeiras correções (T8 de 16/09 etc.) foram gravadas só na cópia de id MENOR (A).
   Resultado: correções invisíveis no site (ex.: Parnaíba 2017 na Tabela 8) e esses
   municípios contados em dobro nas somas por território/estado.

   O plano vem de correcao-rreo/tools/planejar_dedup_relatorios.py (comparação de A e B
   com o dump original, campo a campo). Para cada par:
     1. leva para B os campos que só nós alteramos em A (e linhas que só nós inserimos em A);
     2. apaga A (filhos saem em cascata — onDelete: Cascade em todos os filhos).
   B fica com tudo o que o site já mostra + as correções que estavam escondidas em A.

   Uso (de Observatorio/api):
     node prisma/seed_dedup_relatorios_duplicados.cjs --env .env \
       --plano ../../correcao-rreo/fontes/dedup/plano_dedup_relatorios.json \
       --report reports/dry_run_dedup_relatorios.json            # dry-run (padrão)
     ... --report reports/aplicacao_dedup_relatorios.json --apply # grava (após pg_dump)
*/
const fs = require('fs');

function arg(name) { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : undefined; }
function loadEnv(file) {
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*DATABASE_URL\s*=\s*(.*?)\s*$/);
    if (m) process.env.DATABASE_URL = m[1].replace(/^"|"$/g, '');
  }
}
const q = (s) => `"${s.replace(/"/g, '""')}"`;
const igual = (x, y) => (typeof x === 'number' && typeof y === 'number' ? Math.abs(x - y) < 1e-6 : x === y);

async function main() {
  const envFile = arg('env'); const planoFile = arg('plano'); const reportFile = arg('report');
  const apply = process.argv.includes('--apply');
  if (!envFile || !planoFile || !reportFile) throw new Error('Use --env, --plano e --report.');
  loadEnv(envFile);
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();
  const plano = JSON.parse(fs.readFileSync(planoFile, 'utf8'));
  if (plano.conflitos.length) throw new Error(`Plano tem ${plano.conflitos.length} conflitos — revisar antes.`);

  async function valor(db, tab, fk, relId, tipo, campo) {
    const r = await db.$queryRawUnsafe(`SELECT ${q(campo)} AS v FROM ${q(tab)} WHERE ${q(fk)} = $1 AND tipo::text = $2`, relId, tipo);
    return r.length ? r[0].v : undefined;
  }

  // ---------- 1. conferência (dry-run e pré-apply) ----------
  const erros = [];
  for (const p of plano.pares) {
    const rel = await prisma.$queryRawUnsafe(`SELECT id, ano, "codigoMunicipio" FROM ${q(p.modelo)} WHERE id IN ($1, $2)`, p.apagar, p.manter);
    if (rel.length !== 2 || rel.some((r) => r.ano !== p.ano || r.codigoMunicipio !== p.codigoMunicipio)) {
      erros.push({ par: `${p.modelo} ${p.codigoMunicipio} ${p.ano}`, mensagem: 'PAR_NAO_ENCONTRADO_OU_MUDOU', encontrados: rel.length }); continue;
    }
    for (const u of p.atualizar) {
      const vb = await valor(prisma, u.tabela, u.fk, p.manter, u.tipo, u.campo);
      const va = await valor(prisma, u.tabela, u.fk, p.apagar, u.tipo, u.campo);
      if (!igual(vb, u.de) || !igual(va, u.para)) erros.push({ par: `${p.modelo} ${p.codigoMunicipio} ${p.ano}`, ...u, atualB: vb, atualA: va, mensagem: 'VALOR_DIFERENTE_DO_PLANO' });
    }
    for (const ins of p.inserir) {
      const r = await prisma.$queryRawUnsafe(`SELECT ${q(ins.fk)} AS rel FROM ${q(ins.tabela)} WHERE ${q(ins.fk)} IN ($1, $2) AND tipo::text = $3`, p.apagar, p.manter, ins.tipo);
      const ids = r.map((x) => x.rel);
      if (!ids.includes(p.apagar) || ids.includes(p.manter)) erros.push({ par: `${p.modelo} ${p.codigoMunicipio} ${p.ano}`, tabela: ins.tabela, tipo: ins.tipo, mensagem: 'LINHA_A_INSERIR_JA_EXISTE_OU_SUMIU' });
    }
  }
  const resumo = {
    pares: plano.pares.length,
    municipios: new Set(plano.pares.map((p) => p.codigoMunicipio)).size,
    camposLevadosDeAParaB: plano.pares.reduce((s, p) => s + p.atualizar.length, 0),
    linhasCopiadasDeAParaB: plano.pares.reduce((s, p) => s + p.inserir.length, 0),
    relatoriosApagados: plano.pares.length,
    diferencasOriginaisMantidasComoEmB: plano.diferencas_originais_mantidas_em_B.length,
  };
  console.log(apply ? 'APPLY' : 'DRY-RUN', JSON.stringify(resumo));
  console.log('erros de conferência:', erros.length);
  if (!apply || erros.length) {
    fs.writeFileSync(reportFile, JSON.stringify({ modo: 'dry-run', resumo, erros }, null, 2));
    if (erros.length) console.log(erros.slice(0, 10));
    await prisma.$disconnect();
    if (apply) process.exit(1);
    return;
  }

  // ---------- 2. aplicação (uma transação) ----------
  await prisma.$transaction(async (tx) => {
    for (const p of plano.pares) {
      for (const u of p.atualizar) {
        const n = await tx.$executeRawUnsafe(`UPDATE ${q(u.tabela)} SET ${q(u.campo)} = $1 WHERE ${q(u.fk)} = $2 AND tipo::text = $3`, u.para, p.manter, u.tipo);
        if (n !== 1) throw new Error(`UPDATE afetou ${n} linhas: ${p.modelo} ${p.codigoMunicipio} ${p.ano} ${u.tabela} ${u.tipo}.${u.campo}`);
      }
      for (const ins of p.inserir) {
        const cols = Object.keys(ins.colunas);
        const ph = cols.map((c, i) => `$${i + 1}`);
        const sql = `INSERT INTO ${q(ins.tabela)} (${[...cols, ins.fk, 'tipo'].map(q).join(', ')}) VALUES (${[...ph, `$${cols.length + 1}`, `$${cols.length + 2}::${q(ins.tiposColuna.tipo)}`].join(', ')})`;
        await tx.$executeRawUnsafe(sql, ...cols.map((c) => ins.colunas[c]), p.manter, ins.tipo);
      }
      const n = await tx.$executeRawUnsafe(`DELETE FROM ${q(p.modelo)} WHERE id = $1`, p.apagar);
      if (n !== 1) throw new Error(`DELETE afetou ${n} linhas: ${p.modelo} id ${p.apagar}`);
    }
  }, { timeout: 600000, maxWait: 60000 });

  // ---------- 3. validação lendo de volta ----------
  const validacao = { duplicadasRestantes: {}, camposErrados: [], linhasFaltando: [], apagadosAindaPresentes: [] };
  for (const m of new Set(plano.pares.map((p) => p.modelo))) {
    const r = await prisma.$queryRawUnsafe(`SELECT count(*)::int AS n FROM (SELECT 1 FROM ${q(m)} GROUP BY ano, "codigoMunicipio" HAVING count(*) > 1) x`);
    validacao.duplicadasRestantes[m] = r[0].n;
  }
  for (const p of plano.pares) {
    const a = await prisma.$queryRawUnsafe(`SELECT id FROM ${q(p.modelo)} WHERE id = $1`, p.apagar);
    if (a.length) validacao.apagadosAindaPresentes.push(`${p.modelo} ${p.apagar}`);
    for (const u of p.atualizar) {
      const v = await valor(prisma, u.tabela, u.fk, p.manter, u.tipo, u.campo);
      if (!igual(v, u.para)) validacao.camposErrados.push({ par: `${p.modelo} ${p.codigoMunicipio} ${p.ano}`, ...u, lido: v });
    }
    for (const ins of p.inserir) {
      for (const [c, esperado] of Object.entries(ins.colunas)) {
        const v = await valor(prisma, ins.tabela, ins.fk, p.manter, ins.tipo, c);
        if (!igual(v, esperado)) validacao.linhasFaltando.push({ par: `${p.modelo} ${p.codigoMunicipio} ${p.ano}`, tabela: ins.tabela, tipo: ins.tipo, campo: c, lido: v });
      }
    }
  }
  const ok = Object.values(validacao.duplicadasRestantes).every((n) => n === 0) && !validacao.camposErrados.length
    && !validacao.linhasFaltando.length && !validacao.apagadosAindaPresentes.length;
  fs.writeFileSync(reportFile, JSON.stringify({ modo: 'apply', resumo, validacao, ok }, null, 2));
  console.log('validação:', ok ? 'OK' : 'FALHOU', JSON.stringify(validacao.duplicadasRestantes));
  await prisma.$disconnect();
  if (!ok) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(1); });
