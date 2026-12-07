import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PaginationDto } from 'src/dtos/pagination.dto';
import { GroupType } from 'src/utils/constants';
import { IndicatorsFiltersDto } from '../dto/indicators.dto';
import { RevenueCompositionService } from './revenue_composition.service';
import { buildFilters } from 'src/utils/filter-builder';

@ApiTags('indicators')
@Controller('revenue-composition')
export class RevenueCompositionController {
  constructor(
    private readonly revenueCompositionService: RevenueCompositionService,
  ) {}

  @Get('iptu/:groupType')
  async iptuComposition(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });

    return this.revenueCompositionService.iptuComposition(
      groupType,
      filters,
      anoInicial,
      anoFinal,
      {
        page: Number(page),
        limit: Number(limit),
      },
    );
  }

  @Get('itbi/:groupType')
  async itbiComposition(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });

    return this.revenueCompositionService.itbiComposition(
      groupType,
      filters,
      anoInicial,
      anoFinal,
      {
        page: Number(page),
        limit: Number(limit),
      },
    );
  }

  @Get('iss/:groupType')
  async issComposition(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });

    return this.revenueCompositionService.issComposition(
      groupType,
      filters,
      anoInicial,
      anoFinal,
      {
        page: Number(page),
        limit: Number(limit),
      },
    );
  }

  @Get('irrf/:groupType')
  async irrfComposition(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });

    return this.revenueCompositionService.irrfComposition(
      groupType,
      filters,
      anoInicial,
      anoFinal,
      {
        page: Number(page),
        limit: Number(limit),
      },
    );
  }

  @Get('fpm/:groupType')
  async fpmComposition(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });

    return this.revenueCompositionService.fpmComposition(
      groupType,
      filters,
      anoInicial,
      anoFinal,
      {
        page: Number(page),
        limit: Number(limit),
      },
    );
  }

  @Get('cota-parte-icms/:groupType')
  async cotaParteIcmsComposition(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });

    return this.revenueCompositionService.cotaParteIcmsComposition(
      groupType,
      filters,
      anoInicial,
      anoFinal,
      {
        page: Number(page),
        limit: Number(limit),
      },
    );
  }

  @Get('icms-desoneracao/:groupType')
  async icmsDesoneracaoComposition(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });

    return this.revenueCompositionService.icmsDesoneracaoComposition(
      groupType,
      filters,
      anoInicial,
      anoFinal,
      {
        page: Number(page),
        limit: Number(limit),
      },
    );
  }

  @Get('cota-parte-ipi/:groupType')
  async cotaParteIpiComposition(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });

    return this.revenueCompositionService.cotaParteIpiComposition(
      groupType,
      filters,
      anoInicial,
      anoFinal,
      {
        page: Number(page),
        limit: Number(limit),
      },
    );
  }

  @Get('cota-parte-itr/:groupType')
  async cotaParteItrComposition(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });

    return this.revenueCompositionService.cotaParteItrComposition(
      groupType,
      filters,
      anoInicial,
      anoFinal,
      {
        page: Number(page),
        limit: Number(limit),
      },
    );
  }

  @Get('cota-parte-ipva/:groupType')
  async cotaParteIpvaComposition(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });

    return this.revenueCompositionService.cotaParteIpvaComposition(
      groupType,
      filters,
      anoInicial,
      anoFinal,
      {
        page: Number(page),
        limit: Number(limit),
      },
    );
  }

  @Get('cota-parte-iof-ouro/:groupType')
  async cotaParteIofOuroComposition(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });

    return this.revenueCompositionService.cotaParteIofOuroComposition(
      groupType,
      filters,
      anoInicial,
      anoFinal,
      {
        page: Number(page),
        limit: Number(limit),
      },
    );
  }

  @Get('outras-transferencias/:groupType')
  async outrasTransferenciasComposition(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });

    return this.revenueCompositionService.outrasTransferenciasComposition(
      groupType,
      filters,
      anoInicial,
      anoFinal,
      {
        page: Number(page),
        limit: Number(limit),
      },
    );
  }

  @Get('participacao-receita-impostos-proprios/:groupType')
  async participacaoReceitaImpostosProprios(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });

    return this.revenueCompositionService.participacaoReceitaImpostosProprios(
      groupType,
      filters,
      anoInicial,
      anoFinal,
      {
        page: Number(page),
        limit: Number(limit),
      },
    );
  }

  @Get('participacao-transferencias/:groupType')
  async participacaoTransferenciasComposition(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });

    return this.revenueCompositionService.participacaoTransferenciasComposition(
      groupType,
      filters,
      anoInicial,
      anoFinal,
      {
        page: Number(page),
        limit: Number(limit),
      },
    );
  }

  @Get('razao-impostos-transferencias/:groupType')
  async razaoImpostosTransferenciasComposition(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });

    return this.revenueCompositionService.razaoImpostosTransferenciasComposition(
      groupType,
      filters,
      anoInicial,
      anoFinal,
      {
        page: Number(page),
        limit: Number(limit),
      },
    );
  }

  @Get('razao-transferencias-impostos/:groupType')
  async razaoTransferenciasImpostosComposition(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });

    return this.revenueCompositionService.razaoTransferenciasImpostosComposition(
      groupType,
      filters,
      anoInicial,
      anoFinal,
      {
        page: Number(page),
        limit: Number(limit),
      },
    );
  }

  @Get('participacao-fundeb/:groupType')
  async participacaoFundebComposition(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });

    return this.revenueCompositionService.participacaoFundebComposition(
      groupType,
      filters,
      anoInicial,
      anoFinal,
      {
        page: Number(page),
        limit: Number(limit),
      },
    );
  }

  // Todas as partes da composição da receita numa chamada só (painel de
  // indicadores, "De onde vem a receita"). Mesmo formato de cada rota acima,
  // uma chave por parte; evita 12 idas e vindas do navegador.
  @Get('todas/:groupType')
  async todasComposicoes(
    @Param('groupType') groupType: GroupType,
    @Query()
    {
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
      anoInicial,
      anoFinal,
    }: IndicatorsFiltersDto,
    @Query()
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    const filters = buildFilters({
      codigoMunicipio,
      aglomeradoMunicipio,
      faixaPopulacionalMunicipio,
      territorioDeDesenvolvimentoMunicipio,
      gerenciaRegionalMunicipio,
    });
    const paginacao = { page: Number(page), limit: Number(limit) };
    const s = this.revenueCompositionService;
    const partes = {
      iptu: s.iptuComposition.bind(s),
      iss: s.issComposition.bind(s),
      itbi: s.itbiComposition.bind(s),
      irrf: s.irrfComposition.bind(s),
      ipva: s.cotaParteIpvaComposition.bind(s),
      icms: s.cotaParteIcmsComposition.bind(s),
      fpm: s.fpmComposition.bind(s),
      iofOuro: s.cotaParteIofOuroComposition.bind(s),
      outrasTransferencias: s.outrasTransferenciasComposition.bind(s),
      icmsDesoneracao: s.icmsDesoneracaoComposition.bind(s),
      ipi: s.cotaParteIpiComposition.bind(s),
      itr: s.cotaParteItrComposition.bind(s),
    };
    const respostas = await Promise.all(
      Object.values(partes).map((fn) =>
        fn(groupType, filters, anoInicial, anoFinal, paginacao),
      ),
    );
    return Object.fromEntries(
      Object.keys(partes).map((chave, i) => [chave, respostas[i]]),
    );
  }
}
