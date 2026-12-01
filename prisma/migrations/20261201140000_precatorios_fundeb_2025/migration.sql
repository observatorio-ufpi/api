-- Linha 31.5 do Anexo 8 do RREO a partir de 2025: "Receita de Precatórios - Fundef e Fundeb"
-- (Tabela 4 do protocolo OPEPI de 14/11/2026). Só acrescenta um valor ao enum; não altera dados.
ALTER TYPE "ItemReceitaTipos23" ADD VALUE IF NOT EXISTS 'RECEITA_DE_PRECATORIOS_FUNDEF_FUNDEB' BEFORE 'OUTRAS_RECEITAS_PARA_FINANCIAMENTO_DO_ENSINO';
