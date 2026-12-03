import type {
  IFreightCalculationStrategy,
  SeaLclCalculationInput,
  SeaLclCalculationResult,
} from '../contracts/freight.contract';
import { CurrencyTaxService } from '../services/currency-tax.service';
import { UnitConverterService } from '../services/unit-converter.service';

const DEFAULT_EXCHANGE_RATE_VND = 25450;

/**
 * Sea LCL freight calculation strategy using W/M (1 CBM = 1,000 kg) + VND & VAT.
 */
export class SeaLclStrategy
  implements IFreightCalculationStrategy<SeaLclCalculationInput, SeaLclCalculationResult>
{
  readonly mode = 'sea' as const;
  private readonly converter: UnitConverterService;
  private readonly currencyTax: CurrencyTaxService;

  constructor(converter: UnitConverterService, currencyTax = new CurrencyTaxService()) {
    this.converter = converter;
    this.currencyTax = currencyTax;
  }

  calculate(input: SeaLclCalculationInput): SeaLclCalculationResult {
    const normalized = this.converter.normalizePackages(input.packages);

    let totalPackages = 0;
    let totalGrossWeightKg = 0;
    let totalVolumeCbm = 0;

    for (const item of normalized) {
      totalPackages += item.quantity;
      totalGrossWeightKg += item.totalWeightKg;
      totalVolumeCbm += item.totalVolumeCbm;
    }

    const totalGrossWeightTon = totalGrossWeightKg / 1000;
    const revenueTonWm = Math.max(totalVolumeCbm, totalGrossWeightTon);
    const minWm = Math.max(0, input.minimumWm || 1);
    const billableWm = totalPackages > 0 ? Math.max(revenueTonWm, minWm) : 0;
    const billingBasis = totalGrossWeightTon > totalVolumeCbm ? 'weight' : 'volume';

    const exchangeRateVnd = Math.max(1, input.exchangeRateVnd ?? DEFAULT_EXCHANGE_RATE_VND);
    const localCurrency = input.localCurrency ?? 'USD';
    const freightVatRate = input.freightVatRate ?? 0;
    const localVatRate = input.localVatRate ?? 8;

    const estimatedFreightCost = billableWm * Math.max(0, input.lclRatePerWm || 0);
    const localPerWm =
      Math.max(0, input.cfsFeePerWm || 0) + Math.max(0, input.thcFeePerWm || 0);
    const localRawAmount =
      billableWm * localPerWm + (totalPackages > 0 ? Math.max(0, input.docFee || 0) : 0);

    const estimatedLocalCharges =
      localCurrency === 'USD' ? localRawAmount : localRawAmount / exchangeRateVnd;
    const estimatedTotalCost = estimatedFreightCost + estimatedLocalCharges;

    const freightCostVnd = this.currencyTax.toVnd(estimatedFreightCost, 'USD', exchangeRateVnd);
    const localChargesVnd = this.currencyTax.toVnd(localRawAmount, localCurrency, exchangeRateVnd);

    const freightVat = this.currencyTax.calculateVat(freightCostVnd, freightVatRate);
    const localVat = this.currencyTax.calculateVat(localChargesVnd, localVatRate);

    const totalBeforeVatVnd = freightVat.netVnd + localVat.netVnd;
    const totalVatVnd = freightVat.vatAmountVnd + localVat.vatAmountVnd;
    const estimatedTotalVnd = totalBeforeVatVnd + totalVatVnd;

    const recommendedContainerCode = this.pickContainerHint(totalVolumeCbm, totalGrossWeightKg);
    const shouldConsiderFcl = totalVolumeCbm >= 14 || totalGrossWeightKg >= 14000;

    return {
      totalPackages,
      totalGrossWeightKg,
      totalGrossWeightTon,
      totalVolumeCbm,
      revenueTonWm,
      billableWm,
      billingBasis,
      estimatedFreightCost,
      estimatedLocalCharges,
      estimatedTotalCost,
      exchangeRateVnd,
      freightCostVnd,
      freightVatVnd: freightVat.vatAmountVnd,
      localChargesVnd,
      localVatVnd: localVat.vatAmountVnd,
      totalBeforeVatVnd,
      totalVatVnd,
      estimatedTotalVnd,
      recommendedContainerCode,
      shouldConsiderFcl,
      normalizedPackages: normalized,
    };
  }

  private pickContainerHint(volumeCbm: number, weightKg: number): string {
    if (volumeCbm <= 28 && weightKg <= 28000) {
      return "20'DC";
    }
    if (volumeCbm <= 58 && weightKg <= 26600) {
      return "40'DC";
    }
    if (volumeCbm <= 68 && weightKg <= 26500) {
      return "40'HC";
    }
    return "45'HC / Multi-FCL";
  }
}
