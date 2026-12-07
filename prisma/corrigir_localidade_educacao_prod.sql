-- =====================================================================
-- Banco EDUCACIONAL de produção — tabela "Localidade"
-- Correção de nomes de municípios, territórios e GREs (02/12/2026)
-- =====================================================================
-- O que está errado hoje em produção (lido pela API pública em 02/12/2026):
--   * nome: só 30 dos 224 municípios estão certos; 40 perderam os acentos
--     ("Acau?", "?gua Branca") e 154 estão com nome provisório
--     ("Município 2202778"). O filtro por cidade do educacional compara pelo
--     nome, então esses municípios não são encontrados.
--   * territorio_desenvolvimento: 4 territórios sem acento ("Plan?cie Litor?nea").
--   * gerencia_regional: "?" no lugar do "ª" em todos ("1?", "4?, 19?, 20?, 21?")
--     e 5 municípios na GRE errada — os mesmos que o Anderson apontou:
--     Caxingó (1ª), Cocal de Telha (5ª), Lagoa de São Francisco (3ª),
--     Lagoa do Barro do Piauí (12ª), Lagoa do Piauí (18ª).
-- O "?" está gravado de verdade (byte 0x3F), não é problema de exibição:
-- não dá para reconverter, os textos certos são regravados abaixo.
-- Fonte dos nomes certos: web/src/utils/municipios.mapping.jsx (mesma do site).
--
-- COMO RODAR (no servidor, banco educacional):
--   1. Backup:  pg_dump -Fc -t '"Localidade"' <banco> > localidade_antes_20261202.dump
--   2. psql -v ON_ERROR_STOP=1 -d <banco> -f corrigir_localidade_educacao_prod.sql
--      Por padrão o script termina em ROLLBACK: só mostra o antes/depois.
--   3. Conferiu as contagens? Troque o ROLLBACK do fim por COMMIT e rode de novo.
--   4. Não precisa reiniciar a API (não há cache); confira no site:
--      Educação básica > filtros de território, GRE e cidade.
-- =====================================================================

-- Os textos deste arquivo estão em UTF-8; sem isto o psql pode gravar "?" de novo.
SET client_encoding = 'UTF8';

\echo '== ANTES =='
SELECT count(*) AS total,
       count(*) FILTER (WHERE nome LIKE '%?%') AS nome_com_interrogacao,
       count(*) FILTER (WHERE nome LIKE 'Município %') AS nome_provisorio,
       count(*) FILTER (WHERE territorio_desenvolvimento LIKE '%?%') AS territorio_com_interrogacao,
       count(*) FILTER (WHERE gerencia_regional LIKE '%?%') AS gre_com_interrogacao
FROM "Localidade";

BEGIN;

CREATE TEMP TABLE nomes_certos (codigo_ibge text PRIMARY KEY, nome text NOT NULL) ON COMMIT DROP;
INSERT INTO nomes_certos (codigo_ibge, nome) VALUES
  ('2200053', 'Acauã'),
  ('2200103', 'Agricolândia'),
  ('2200202', 'Água Branca'),
  ('2200251', 'Alagoinha do Piauí'),
  ('2200277', 'Alegrete do Piauí'),
  ('2200301', 'Alto Longá'),
  ('2200400', 'Altos'),
  ('2200459', 'Alvorada do Gurguéia'),
  ('2200509', 'Amarante'),
  ('2200608', 'Angical do Piauí'),
  ('2200707', 'Anísio de Abreu'),
  ('2200806', 'Antônio Almeida'),
  ('2200905', 'Aroazes'),
  ('2200954', 'Aroeiras do Itaim'),
  ('2201002', 'Arraial'),
  ('2201051', 'Assunção do Piauí'),
  ('2201101', 'Avelino Lopes'),
  ('2201150', 'Baixa Grande do Ribeiro'),
  ('2201176', 'Barra D''Alcântara'),
  ('2201200', 'Barras'),
  ('2201309', 'Barreiras do Piauí'),
  ('2201408', 'Barro Duro'),
  ('2201507', 'Batalha'),
  ('2201556', 'Bela Vista do Piauí'),
  ('2201572', 'Belém do Piauí'),
  ('2201606', 'Beneditinos'),
  ('2201705', 'Bertolínia'),
  ('2201739', 'Betânia do Piauí'),
  ('2201770', 'Boa Hora'),
  ('2201804', 'Bocaina'),
  ('2201903', 'Bom Jesus'),
  ('2201919', 'Bom Princípio do Piauí'),
  ('2201929', 'Bonfim do Piauí'),
  ('2201945', 'Boqueirão do Piauí'),
  ('2201960', 'Brasileira'),
  ('2201988', 'Brejo do Piauí'),
  ('2202000', 'Buriti dos Lopes'),
  ('2202026', 'Buriti dos Montes'),
  ('2202059', 'Cabeceiras do Piauí'),
  ('2202075', 'Cajazeiras do Piauí'),
  ('2202083', 'Cajueiro da Praia'),
  ('2202091', 'Caldeirão Grande do Piauí'),
  ('2202109', 'Campinas do Piauí'),
  ('2202117', 'Campo Alegre do Fidalgo'),
  ('2202133', 'Campo Grande do Piauí'),
  ('2202174', 'Campo Largo do Piauí'),
  ('2202208', 'Campo Maior'),
  ('2202251', 'Canavieira'),
  ('2202307', 'Canto do Buriti'),
  ('2202406', 'Capitão de Campos'),
  ('2202455', 'Capitão Gervásio Oliveira'),
  ('2202505', 'Caracol'),
  ('2202539', 'Caraúbas do Piauí'),
  ('2202554', 'Caridade do Piauí'),
  ('2202604', 'Castelo do Piauí'),
  ('2202653', 'Caxingó'),
  ('2202703', 'Cocal'),
  ('2202711', 'Cocal de Telha'),
  ('2202729', 'Cocal dos Alves'),
  ('2202737', 'Coivaras'),
  ('2202752', 'Colônia do Gurguéia'),
  ('2202778', 'Colônia do Piauí'),
  ('2202802', 'Conceição do Canindé'),
  ('2202851', 'Coronel José Dias'),
  ('2202901', 'Corrente'),
  ('2203008', 'Cristalândia do Piauí'),
  ('2203107', 'Cristino Castro'),
  ('2203206', 'Curimatá'),
  ('2203230', 'Currais'),
  ('2203255', 'Curralinhos'),
  ('2203271', 'Curral Novo do Piauí'),
  ('2203305', 'Demerval Lobão'),
  ('2203354', 'Dirceu Arcoverde'),
  ('2203404', 'Dom Expedito Lopes'),
  ('2203420', 'Domingos Mourão'),
  ('2203453', 'Dom Inocêncio'),
  ('2203503', 'Elesbão Veloso'),
  ('2203602', 'Eliseu Martins'),
  ('2203701', 'Esperantina'),
  ('2203750', 'Fartura do Piauí'),
  ('2203800', 'Flores do Piauí'),
  ('2203859', 'Floresta do Piauí'),
  ('2203909', 'Floriano'),
  ('2204006', 'Francinópolis'),
  ('2204105', 'Francisco Ayres'),
  ('2204154', 'Francisco Macedo'),
  ('2204204', 'Francisco Santos'),
  ('2204303', 'Fronteiras'),
  ('2204352', 'Geminiano'),
  ('2204402', 'Gilbués'),
  ('2204501', 'Guadalupe'),
  ('2204550', 'Guaribas'),
  ('2204600', 'Hugo Napoleão'),
  ('2204659', 'Ilha Grande'),
  ('2204709', 'Inhuma'),
  ('2204808', 'Ipiranga do Piauí'),
  ('2204907', 'Isaías Coelho'),
  ('2205003', 'Itainópolis'),
  ('2205102', 'Itaueira'),
  ('2205151', 'Jacobina do Piauí'),
  ('2205201', 'Jaicós'),
  ('2205250', 'Jardim do Mulato'),
  ('2205276', 'Jatobá do Piauí'),
  ('2205300', 'Jerumenha'),
  ('2205359', 'João Costa'),
  ('2205409', 'Joaquim Pires'),
  ('2205458', 'Joca Marques'),
  ('2205508', 'José de Freitas'),
  ('2205516', 'Juazeiro do Piauí'),
  ('2205524', 'Júlio Borges'),
  ('2205532', 'Jurema'),
  ('2205540', 'Lagoinha do Piauí'),
  ('2205557', 'Lagoa Alegre'),
  ('2205565', 'Lagoa do Barro do Piauí'),
  ('2205573', 'Lagoa de São Francisco'),
  ('2205581', 'Lagoa do Piauí'),
  ('2205599', 'Lagoa do Sítio'),
  ('2205607', 'Landri Sales'),
  ('2205706', 'Luís Correia'),
  ('2205805', 'Luzilândia'),
  ('2205854', 'Madeiro'),
  ('2205904', 'Manoel Emídio'),
  ('2205953', 'Marcolândia'),
  ('2206001', 'Marcos Parente'),
  ('2206050', 'Massapê do Piauí'),
  ('2206100', 'Matias Olímpio'),
  ('2206209', 'Miguel Alves'),
  ('2206308', 'Miguel Leão'),
  ('2206357', 'Milton Brandão'),
  ('2206407', 'Monsenhor Gil'),
  ('2206506', 'Monsenhor Hipólito'),
  ('2206605', 'Monte Alegre do Piauí'),
  ('2206654', 'Morro Cabeça no Tempo'),
  ('2206670', 'Morro do Chapéu do Piauí'),
  ('2206696', 'Murici dos Portelas'),
  ('2206704', 'Nazaré do Piauí'),
  ('2206720', 'Nazária'),
  ('2206753', 'Nossa Senhora de Nazaré'),
  ('2206803', 'Nossa Senhora dos Remédios'),
  ('2206902', 'Novo Oriente do Piauí'),
  ('2206951', 'Novo Santo Antônio'),
  ('2207009', 'Oeiras'),
  ('2207108', 'Olho D''Água do Piauí'),
  ('2207207', 'Padre Marcos'),
  ('2207306', 'Paes Landim'),
  ('2207355', 'Pajeú do Piauí'),
  ('2207405', 'Palmeira do Piauí'),
  ('2207504', 'Palmeirais'),
  ('2207553', 'Paquetá'),
  ('2207603', 'Parnaguá'),
  ('2207702', 'Parnaíba'),
  ('2207751', 'Passagem Franca do Piauí'),
  ('2207777', 'Patos do Piauí'),
  ('2207793', 'Pau D''Arco do Piauí'),
  ('2207801', 'Paulistana'),
  ('2207850', 'Pavussu'),
  ('2207900', 'Pedro II'),
  ('2207934', 'Pedro Laurentino'),
  ('2207959', 'Nova Santa Rita'),
  ('2208007', 'Picos'),
  ('2208106', 'Pimenteiras'),
  ('2208205', 'Pio IX'),
  ('2208304', 'Piracuruca'),
  ('2208403', 'Piripiri'),
  ('2208502', 'Porto'),
  ('2208551', 'Porto Alegre do Piauí'),
  ('2208601', 'Prata do Piauí'),
  ('2208650', 'Queimada Nova'),
  ('2208700', 'Redenção do Gurguéia'),
  ('2208809', 'Regeneração'),
  ('2208858', 'Riacho Frio'),
  ('2208874', 'Ribeira do Piauí'),
  ('2208908', 'Ribeiro Gonçalves'),
  ('2209005', 'Rio Grande do Piauí'),
  ('2209104', 'Santa Cruz do Piauí'),
  ('2209153', 'Santa Cruz dos Milagres'),
  ('2209203', 'Santa Filomena'),
  ('2209302', 'Santa Luz'),
  ('2209351', 'Santana do Piauí'),
  ('2209377', 'Santa Rosa do Piauí'),
  ('2209401', 'Santo Antônio de Lisboa'),
  ('2209450', 'Santo Antônio dos Milagres'),
  ('2209500', 'Santo Inácio do Piauí'),
  ('2209559', 'São Braz do Piauí'),
  ('2209609', 'São Félix do Piauí'),
  ('2209658', 'São Francisco de Assis do Piauí'),
  ('2209708', 'São Francisco do Piauí'),
  ('2209757', 'São Gonçalo do Gurguéia'),
  ('2209807', 'São Gonçalo do Piauí'),
  ('2209856', 'São João da Canabrava'),
  ('2209872', 'São João da Fronteira'),
  ('2209906', 'São João da Serra'),
  ('2209955', 'São João da Varjota'),
  ('2209971', 'São João do Arraial'),
  ('2210003', 'São João do Piauí'),
  ('2210052', 'São José do Divino'),
  ('2210102', 'São José do Peixe'),
  ('2210201', 'São José do Piauí'),
  ('2210300', 'São Julião'),
  ('2210359', 'São Lourenço do Piauí'),
  ('2210375', 'São Luis do Piauí'),
  ('2210383', 'São Miguel da Baixa Grande'),
  ('2210391', 'São Miguel do Fidalgo'),
  ('2210409', 'São Miguel do Tapuio'),
  ('2210508', 'São Pedro do Piauí'),
  ('2210607', 'São Raimundo Nonato'),
  ('2210623', 'Sebastião Barros'),
  ('2210631', 'Sebastião Leal'),
  ('2210656', 'Sigefredo Pacheco'),
  ('2210706', 'Simões'),
  ('2210805', 'Simplício Mendes'),
  ('2210904', 'Socorro do Piauí'),
  ('2210938', 'Sussuapara'),
  ('2210953', 'Tamboril do Piauí'),
  ('2210979', 'Tanque do Piauí'),
  ('2211001', 'Teresina'),
  ('2211100', 'União'),
  ('2211209', 'Uruçuí'),
  ('2211308', 'Valença do Piauí'),
  ('2211357', 'Várzea Branca'),
  ('2211407', 'Várzea Grande'),
  ('2211506', 'Vera Mendes'),
  ('2211605', 'Vila Nova do Piauí'),
  ('2211704', 'Wall Ferraz');

\echo '== nomes que vão mudar =='
SELECT l.codigo_ibge, l.nome AS nome_atual, n.nome AS nome_certo
FROM "Localidade" l JOIN nomes_certos n USING (codigo_ibge)
WHERE l.nome IS DISTINCT FROM n.nome
ORDER BY n.nome;

UPDATE "Localidade" l SET nome = n.nome
FROM nomes_certos n
WHERE l.codigo_ibge = n.codigo_ibge AND l.nome IS DISTINCT FROM n.nome;

UPDATE "Localidade" SET territorio_desenvolvimento = CASE territorio_desenvolvimento
  WHEN 'Plan?cie Litor?nea' THEN 'Planície Litorânea'
  WHEN 'Tabuleiros do Alto Parna?ba' THEN 'Tabuleiros do Alto Parnaíba'
  WHEN 'Vale do Canind?' THEN 'Vale do Canindé'
  WHEN 'Vale dos Rios Piau? e Itaueiras' THEN 'Vale dos Rios Piauí e Itaueiras'
  ELSE territorio_desenvolvimento END
WHERE territorio_desenvolvimento LIKE '%?%';

UPDATE "Localidade" SET gerencia_regional = replace(gerencia_regional, '?', 'ª')
WHERE gerencia_regional LIKE '%?%';

\echo '== GREs corrigidas (5 municípios) =='
SELECT codigo_ibge, nome, gerencia_regional AS gre_atual FROM "Localidade"
WHERE codigo_ibge IN ('2202653', '2202711', '2205573', '2205565', '2205581') ORDER BY nome;
UPDATE "Localidade" SET gerencia_regional = '1ª' WHERE codigo_ibge = '2202653';  -- Caxingó
UPDATE "Localidade" SET gerencia_regional = '5ª' WHERE codigo_ibge = '2202711';  -- Cocal de Telha
UPDATE "Localidade" SET gerencia_regional = '3ª' WHERE codigo_ibge = '2205573';  -- Lagoa de São Francisco
UPDATE "Localidade" SET gerencia_regional = '12ª' WHERE codigo_ibge = '2205565';  -- Lagoa do Barro do Piauí
UPDATE "Localidade" SET gerencia_regional = '18ª' WHERE codigo_ibge = '2205581';  -- Lagoa do Piauí

\echo '== DEPOIS (esperado: 0 nas colunas de problema) =='
SELECT count(*) AS total,
       count(*) FILTER (WHERE nome LIKE '%?%') AS nome_com_interrogacao,
       count(*) FILTER (WHERE nome LIKE 'Município %') AS nome_provisorio,
       count(*) FILTER (WHERE territorio_desenvolvimento LIKE '%?%') AS territorio_com_interrogacao,
       count(*) FILTER (WHERE gerencia_regional LIKE '%?%') AS gre_com_interrogacao
FROM "Localidade";
\echo '== territórios e GREs (esperado: 12 territórios; GREs 1ª–18ª e "4ª, 19ª, 20ª, 21ª") =='
SELECT territorio_desenvolvimento, count(*) FROM "Localidade" GROUP BY 1 ORDER BY 1;
SELECT gerencia_regional, count(*) FROM "Localidade" GROUP BY 1 ORDER BY 1;

-- Troque por COMMIT depois de conferir a saída acima.
ROLLBACK;
