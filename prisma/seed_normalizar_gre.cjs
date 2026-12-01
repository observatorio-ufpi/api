/* Normaliza o formato da GRE (gerenciaRegionalMunicipio) nos relatórios municipais.

   Por quê (01/12/2026): 13 municípios estavam gravados como "1ª", "5ª", "12ª"... enquanto os
   outros 211 usam só o número ("1", "5", "12"). O filtro por GRE da API compara com o número
   (src/utils/filter-builder.ts), então esses 13 sumiam de todas as consultas por GRE — o que
   o Anderson viu como "classificados em GREs erradas" (Caxingó, Cocal de Telha, Lagoa de São
   Francisco, Lagoa do Barro do Piauí, Lagoa do Piauí; os outros 8 tinham o mesmo problema).
   O número da GRE de cada um já estava certo; só o "ª" sai.

   Uso (de Observatorio/api):
     node prisma/seed_normalizar_gre.cjs --env .env --report reports/dry_run_normalizar_gre.json
     node prisma/seed_normalizar_gre.cjs --env .env --report reports/aplicacao_normalizar_gre.json --apply
*/
const fs = require('fs');

function arg(name) { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : undefined; }
function loadEnv(file) {
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*DATABASE_URL\s*=\s*(.*?)\s*$/);
    if (m) process.env.DATABASE_URL = m[1].replace(/^"|"$/g, '');
  }
}
const MODELOS = ['06', '0708', '0912', '1314', '1516', '1718', '1920', '21', '23'].map((p) => `RelatorioMunicipal${p}`);

async function main() {
  const envFile = arg('env'); const reportFile = arg('report');
  const apply = process.argv.includes('--apply');
  if (!envFile || !reportFile) throw new Error('Use --env e --report.');
  loadEnv(envFile);
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();

  const plano = [];
  for (const m of MODELOS) {
    const linhas = await prisma.$queryRawUnsafe(
      `SELECT "codigoMunicipio" AS cod, "gerenciaRegionalMunicipio" AS antes, replace("gerenciaRegionalMunicipio", 'ª', '') AS depois, count(*)::int AS n
       FROM "${m}" WHERE "gerenciaRegionalMunicipio" LIKE '%ª%' GROUP BY 1, 2 ORDER BY 1`);
    for (const l of linhas) plano.push({ modelo: m, ...l });
  }
  const resumo = { relatorios: plano.reduce((s, p) => s + p.n, 0), municipios: new Set(plano.map((p) => p.cod)).size };
  console.log(apply ? 'APPLY' : 'DRY-RUN', JSON.stringify(resumo));
  const porMun = {};
  for (const p of plano) porMun[p.cod] = `${p.antes} -> ${p.depois}`;
  console.log(porMun);
  if (!apply) {
    fs.writeFileSync(reportFile, JSON.stringify({ modo: 'dry-run', resumo, plano }, null, 2));
    await prisma.$disconnect();
    return;
  }

  let alterados = 0;
  await prisma.$transaction(async (tx) => {
    for (const m of MODELOS) {
      alterados += await tx.$executeRawUnsafe(`UPDATE "${m}" SET "gerenciaRegionalMunicipio" = replace("gerenciaRegionalMunicipio", 'ª', '') WHERE "gerenciaRegionalMunicipio" LIKE '%ª%'`);
    }
  });

  // validação: nenhum "ª" restante e cada município com a GRE esperada em todos os relatórios
  const restantes = {}; const errados = [];
  for (const m of MODELOS) {
    restantes[m] = (await prisma.$queryRawUnsafe(`SELECT count(*)::int AS n FROM "${m}" WHERE "gerenciaRegionalMunicipio" LIKE '%ª%'`))[0].n;
  }
  for (const p of plano) {
    const r = await prisma.$queryRawUnsafe(`SELECT DISTINCT "gerenciaRegionalMunicipio" AS g FROM "${p.modelo}" WHERE "codigoMunicipio" = $1`, p.cod);
    if (r.length !== 1 || r[0].g !== p.depois) errados.push({ ...p, lido: r.map((x) => x.g) });
  }
  const ok = alterados === resumo.relatorios && Object.values(restantes).every((n) => n === 0) && !errados.length;
  fs.writeFileSync(reportFile, JSON.stringify({ modo: 'apply', resumo, alterados, restantes, errados, ok, plano }, null, 2));
  console.log('alterados:', alterados, '| validação:', ok ? 'OK' : 'FALHOU', errados.slice(0, 5));
  await prisma.$disconnect();
  if (!ok) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(1); });
