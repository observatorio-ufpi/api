/* Carga do RREO 2025 (Anexo 8, 6º bimestre) dos municípios já baixados e extraídos.

   Entrada: correcao-rreo/extracao_2025/rreo_lote_2025_raw.json — saída do extrator oficial
   rodado com `pdftotext -raw` (correcao-rreo/tools/extrair_rreo_raw.py) e validada por
   correcao-rreo/tools/validar_extracao_2025.py (API do SIOPE + somas internas +
   percentuais oficiais: 0 divergências).

   Modelo: RelatorioMunicipal23 (mesmo layout de 2023/2024), mesmos campos por categoria
   da carga dos 19 municípios faltantes (importar_19_municipios_faltantes.cjs).

   Única diferença de layout 2024 -> 2025 (conferida linha a linha nos PDFs):
     - 31.5 virou "RECEITA DE PRECATÓRIOS - FUNDEF E FUNDEB" (linha nova). O extrator mapeia
       por código e a punha em OUTRAS_RECEITAS_PARA_FINANCIAMENTO_DO_ENSINO — errado.
       Desde 01/12/2026 (protocolo OPEPI de 14/11/2026, Tabela 4 com coluna de precatórios)
       é gravada em RECEITA_DE_PRECATORIOS_FUNDEF_FUNDEB (migration 20261201140000).
     - 31.6 "OUTRAS RECEITAS PARA FINANCIAMENTO DO ENSINO" (era a 31.5 até 2024) ->
       OUTRAS_RECEITAS_PARA_FINANCIAMENTO_DO_ENSINO.

   Classificação geográfica / população: copiadas do relatório de 2024 do mesmo município.
   Não sobrescreve nada. Se o relatório 2025 do município já existe, o script só COMPLETA:
   cria as linhas que faltam (ex.: a 31.5 nos 113 carregados em 12/11) e confere que as
   linhas existentes têm os mesmos valores do PDF (diferença = erro, nada é gravado).

   Uso (de Observatorio/api):
     node prisma/importar_rreo_2025.cjs --env .env --lote ../../correcao-rreo/extracao_2025/rreo_lote_2025_raw.json \
       --report reports/dry_run_rreo_2025.json             # dry-run (padrão)
     ... --report reports/aplicacao_rreo_2025.json --apply  # grava (após pg_dump)
*/
const fs = require('fs');

function arg(name) { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : undefined; }
function loadEnv(file) {
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*DATABASE_URL\s*=\s*(.*?)\s*$/);
    if (m) process.env.DATABASE_URL = m[1].replace(/^"|"$/g, '');
  }
}

const CATEGORIAS_23 = {
  receita: { delegate: 'receita23', campos: ['previsaoAtualizada', 'receitasRealizadasAteBimestre'] },
  despesa: { delegate: 'despesa23', campos: ['dotacaoAtualizada', 'despesasEmpenhadasAteBimestre', 'despesasLiquidadasAteBimestre', 'despesasPagasAteBimestre', 'inscritosEmRestosAPagarNaoProcessados'] },
  recursosRecebidosNaoUtilizados: { delegate: 'recursosRecebidosNaoUtilizados23', campos: ['valor'] },
  despesasCusteadasFundebExercicio: { delegate: 'despesasCusteadasFundebExercicio23', campos: ['despesasEmpenhadasAteBimestre', 'despesasLiquidadasAteBimestre', 'despesasPagasAteBimestre', 'inscritosEmRestosAPagarNaoProcessados', 'inscritasEmRestosAPagarSemCaixa', 'despesasSuperiorAoTotalDasReceitas'] },
  indicadoresArt212: { delegate: 'indicadores23Art212', campos: ['valorExigido', 'valorAplicado', 'valorConsideradoAposDeducoes', 'percentualAplicado'] },
  indicadorArt25Maximo10PorCentoDeSuperavit: { delegate: 'indicador23Art25Maximo10PorCentoDeSuperavit', campos: ['valorMaximoPermitido', 'valorNaoAplicado', 'valorNaoAplicadoAposAjuste', 'valorNaoAplicadoExcedenteMaximoPermitido', 'percentualNaoAplicado'] },
  indicadorArt25AplicacaoSuperavit: { delegate: 'indicador23Art25AplicacaoSuperavit', campos: ['valorSuperavitExercicioAnterior', 'valorNaoAplicadoExercicioAnterior', 'valorSuperavitAplicadoAtePrimeiroQuadrimestre', 'valorAplicadoAtePrimeiroQuadrimestre', 'valorTotalSuperavitNaoAplicadoAteFinalExercicio', 'valorAplicadoAtePrimeiroQuadrimestreLimiteConstitucional'] },
  apuracaoDespesasLimiteMinimoConstitucional: { delegate: 'apuracaoDespesasLimiteMinimoConstitucional23', campos: ['valor'] },
  apuracaoLimiteMinimoConstitucional: { delegate: 'apuracaoLimiteMinimoConstitucional23', campos: ['valorExigido', 'valorAplicado', 'percentualAplicado'] },
  restosAPagarParaCumprimentoDoLimite: { delegate: 'restosAPagarParaCumprimentoDoLimite23', campos: ['saldoInicial', 'rpLiquidados', 'rpPagos', 'rpCancelados', 'saldoFinal'] },
  controleDisponibilidadeFinanceiraEConciliacaoBancaria: { delegate: 'controleDisponibilidadeFinanceiraEConciliacaoBancaria23', campos: ['fundeb', 'salarioEducacao'] },
};
const CLASSIFICACAO = ['territorioDeDesenvolvimentoMunicipio', 'aglomeradoMunicipio', 'gerenciaRegionalMunicipio', 'populacaoMunicipio', 'faixaPopulacionalMunicipio'];

/** Ajusta a mudança de layout de 2025 nas linhas 31.5/31.6. Devolve [categoria, item] ou null (não gravar). */
function ajustar2025(categoria, item) {
  if (item.codigoLinhaRreo === '31.5') return ['receita', { ...item, tipoEnumBanco: 'RECEITA_DE_PRECATORIOS_FUNDEF_FUNDEB' }];
  if (item.codigoLinhaRreo === '31.6') return ['receita', { ...item, tipoEnumBanco: 'OUTRAS_RECEITAS_PARA_FINANCIAMENTO_DO_ENSINO' }];
  return [categoria, item];
}

async function main() {
  const envFile = arg('env'); const loteFile = arg('lote'); const reportFile = arg('report');
  const apply = process.argv.includes('--apply');
  if (!envFile || !loteFile || !reportFile) throw new Error('Use --env, --lote e --report.');
  loadEnv(envFile);
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();
  const docs = JSON.parse(fs.readFileSync(loteFile, 'utf8')).documentos;

  const plano = []; const avisos = []; const erros = []; const precatorios = [];
  for (const doc of docs) {
    const { modeloPrisma, ano, codigoMunicipio, nomeMunicipio } = doc.registroPrincipal;
    const cod = codigoMunicipio.slice(0, 6);
    if (modeloPrisma !== 'RelatorioMunicipal23' || ano !== '2025') { erros.push(`${nomeMunicipio}: modelo/ano inesperado ${modeloPrisma}/${ano}`); continue; }
    if (!doc.fonte.arquivo.includes(`_${cod}_6_2025`)) { erros.push(`${nomeMunicipio}: código ${cod} não bate com o arquivo ${doc.fonte.arquivo}`); continue; }
    const existentes = await prisma.relatorioMunicipal23.findMany({ where: { ano: '2025', codigoMunicipio: cod } });
    if (existentes.length > 1) { erros.push(`${nomeMunicipio}: ${existentes.length} relatórios 2025 (duplicado)`); continue; }
    const existe = existentes[0];
    const base = await prisma.relatorioMunicipal23.findFirst({ where: { ano: '2024', codigoMunicipio: cod } });
    if (!base) { erros.push(`${nomeMunicipio}: sem relatório 2024 para copiar a classificação geográfica`); continue; }

    const filhos = []; const vistos = new Set();
    for (const [cat0, itens] of Object.entries(doc.entidadesRelacionadas)) {
      for (const item0 of itens) {
        if (item0.codigoLinhaRreo === '31.5') precatorios.push({ codigoMunicipio: cod, nomeMunicipio, previsaoAtualizada: item0.valoresNaOrdemDoDocumento[0], realizado: item0.valoresNaOrdemDoDocumento[1] });
        const aj = ajustar2025(cat0, item0);
        if (!aj) continue;
        const [categoria, item] = aj;
        const cfg = CATEGORIAS_23[categoria];
        if (!cfg) { erros.push(`${nomeMunicipio}: categoria sem destino "${categoria}" (linha ${item.codigoLinhaRreo})`); continue; }
        if (!item.tipoEnumBanco) { erros.push(`${nomeMunicipio}: linha ${item.codigoLinhaRreo} sem enum`); continue; }
        const v = item.valoresNaOrdemDoDocumento;
        if (v.length !== cfg.campos.length || v.some((x) => typeof x !== 'number' || !Number.isFinite(x))) {
          erros.push(`${nomeMunicipio}: ${categoria}/${item.tipoEnumBanco} esperava ${cfg.campos.length} números, veio ${JSON.stringify(v)}`); continue;
        }
        const chave = `${cfg.delegate}|${item.tipoEnumBanco}`;
        if (vistos.has(chave)) { erros.push(`${nomeMunicipio}: tipo repetido ${chave} (linha ${item.codigoLinhaRreo})`); continue; }
        vistos.add(chave);
        const dados = {}; cfg.campos.forEach((c, i) => { dados[c] = v[i]; });
        filhos.push({ delegate: cfg.delegate, tipo: item.tipoEnumBanco, linha: item.codigoLinhaRreo, dados });
      }
    }
    const relatorio = { ano: '2025', codigoMunicipio: cod, nomeMunicipio: base.nomeMunicipio };
    for (const c of CLASSIFICACAO) relatorio[c] = base[c];
    let aCriar = filhos;
    if (existe) {
      aCriar = [];
      for (const f of filhos) {
        const atual = await prisma[f.delegate].findFirst({ where: { relatorioMunicialId: existe.id, tipo: f.tipo } });
        if (!atual) { aCriar.push(f); continue; }
        for (const [c, v] of Object.entries(f.dados)) {
          if (Math.abs(atual[c] - v) > 1e-6) erros.push(`${nomeMunicipio}: ${f.delegate}/${f.tipo}.${c} no banco ${atual[c]} ≠ PDF ${v}`);
        }
      }
    }
    plano.push({ nomeMunicipio: base.nomeMunicipio, codigoMunicipio: cod, arquivo: doc.fonte.arquivo, relatorioExistenteId: existe ? existe.id : null, relatorio, filhos, aCriar });
  }

  const resumo = {
    documentos: docs.length,
    relatoriosACriar: plano.filter((p) => !p.relatorioExistenteId).length,
    relatoriosACompletar: plano.filter((p) => p.relatorioExistenteId && p.aCriar.length).length,
    linhasACriar: plano.reduce((s, p) => s + p.aCriar.length, 0),
    porTabela: plano.flatMap((p) => p.aCriar).reduce((m, f) => ({ ...m, [`${f.delegate}${f.tipo === 'RECEITA_DE_PRECATORIOS_FUNDEF_FUNDEB' ? ' (precatórios 31.5)' : ''}`]: (m[`${f.delegate}${f.tipo === 'RECEITA_DE_PRECATORIOS_FUNDEF_FUNDEB' ? ' (precatórios 31.5)' : ''}`] || 0) + 1 }), {}),
    municipiosComPrecatorios: precatorios.filter((x) => x.previsaoAtualizada || x.realizado).length,
  };
  console.log(apply ? 'APPLY' : 'DRY-RUN', JSON.stringify(resumo));
  console.log(`avisos: ${avisos.length} | erros: ${erros.length}`);
  [...avisos, ...erros].slice(0, 15).forEach((a) => console.log('  - ' + a));

  if (!apply || erros.length) {
    fs.writeFileSync(reportFile, JSON.stringify({ modo: 'dry-run', resumo, avisos, erros, precatorios, plano }, null, 2));
    await prisma.$disconnect();
    if (apply) process.exit(1);
    return;
  }

  const criados = [];
  await prisma.$transaction(async (tx) => {
    for (const p of plano) {
      if (!p.aCriar.length) continue;
      const id = p.relatorioExistenteId || (await tx.relatorioMunicipal23.create({ data: p.relatorio })).id;
      for (const f of p.aCriar) await tx[f.delegate].create({ data: { ...f.dados, tipo: f.tipo, relatorioMunicialId: id } });
      criados.push({ codigoMunicipio: p.codigoMunicipio, nomeMunicipio: p.nomeMunicipio, relatorioId: id, novo: !p.relatorioExistenteId, linhasCriadas: p.aCriar.length });
    }
  }, { timeout: 600000, maxWait: 60000 });

  // validação lendo de volta
  const problemas = [];
  for (const p of plano) {
    const rels = await prisma.relatorioMunicipal23.findMany({ where: { ano: '2025', codigoMunicipio: p.codigoMunicipio } });
    if (rels.length !== 1) { problemas.push(`${p.nomeMunicipio}: ${rels.length} relatórios 2025`); continue; }
    for (const f of p.filhos) {
      const lido = await prisma[f.delegate].findFirst({ where: { relatorioMunicialId: rels[0].id, tipo: f.tipo } });
      if (!lido) { problemas.push(`${p.nomeMunicipio}: falta ${f.delegate}/${f.tipo}`); continue; }
      for (const [c, v] of Object.entries(f.dados)) if (Math.abs(lido[c] - v) > 1e-6) problemas.push(`${p.nomeMunicipio}: ${f.delegate}/${f.tipo}.${c} lido ${lido[c]} ≠ ${v}`);
    }
  }
  const ok = !problemas.length;
  fs.writeFileSync(reportFile, JSON.stringify({ modo: 'apply', resumo, avisos, precatorios, criados, validacao: { ok, problemas } }, null, 2));
  console.log('validação:', ok ? 'OK' : 'FALHOU', problemas.slice(0, 10));
  await prisma.$disconnect();
  if (!ok) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(1); });
