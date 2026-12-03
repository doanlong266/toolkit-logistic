import type {
  AirCalculationInput,
  AirCalculationResult,
  AirRateBreakComparison,
  IFreightCalculationStrategy,
} from '../contracts/freight.contract';
import { CurrencyTaxService } from '../services/currency-tax.service';
import { UnitConverterService } from '../services/unit-converter.service';

const DEFAULT_EXCHANGE_RATE_VND = 25450;

/**
 * Air freight calculation strategy (IATA volumetric divisor + 0.5 kg rounding + VND & VAT).
 */
export class AirFreightStrategy
  implements IFreightCalculationStrategy<AirCalculationInput, AirCalculationResult>
{
  readonly mode = 'air' as const;
  private readonly converter: UnitConverterService;
  private readonly currencyTax: CurrencyTaxService;

  constructor(converter: UnitConverterService, currencyTax = new CurrencyTaxService()) {
    this.converter = converter;
    this.currencyTax = currencyTax;
  }

  calculate(input: AirCalculationInput): AirCalculationResult {
    const normalized = this.converter.normalizePackages(input.packages);

    let totalPackages = 0;
    let totalGrossWeightKg = 0;
    let totalVolumeCbm = 0;
    let rawVolumetricWeightKg = 0;

    for (const item of normalized) {
      totalPackages += item.quantity;
      totalGrossWeightKg += item.totalWeightKg;
      totalVolumeCbm += item.totalVolumeCbm;
      const cubicCm = item.lengthCm * item.widthCm * item.heightCm * item.quantity;
      rawVolumetricWeightKg += cubicCm / input.divisor;
    }

    const roundedGross = this.converter.roundToHalfKg(totalGrossWeightKg);
    const roundedVolumetric = this.converter.roundToHalfKg(rawVolumetricWeightKg);
    const chargeableWeightKg = Math.max(roundedGross, roundedVolumetric);
    const isVolumetricDominant = roundedVolumetric > roundedGross;

    const safeRate = Math.max(0, input.ratePerKg || 0);
    const safeFsc = Math.max(0, input.fuelSurchargePerKg || 0);
    const safeSsc = Math.max(0, input.securitySurchargePerKg || 0);
    const safeAwb = totalPackages > 0 ? Math.max(0, input.awbFee || 0) : 0;
    const awbCurrency = input.awbCurrency ?? 'USD';
    const exchangeRateVnd = Math.max(1, input.exchangeRateVnd ?? DEFAULT_EXCHANGE_RATE_VND);
    const freightVatRate = input.freightVatRate ?? 0;
    const localVatRate = input.localVatRate ?? 8;
    const localHandlingPerKgVnd = Math.max(0, input.localHandlingPerKgVnd ?? 0);

    const estimatedFreightCost = chargeableWeightKg * safeRate;
    const surchargesUsd = chargeableWeightKg * (safeFsc + safeSsc);
    const awbUsd =
      awbCurrency === 'USD' ? safeAwb : safeAwb / exchangeRateVnd;
    const localHandlingVnd =
      totalPackages > 0 ? Math.round(chargeableWeightKg * localHandlingPerKgVnd) : 0;
    const localHandlingUsd = localHandlingVnd / exchangeRateVnd;

    const estimatedSurcharges = surchargesUsd + awbUsd;
    const estimatedTotalCost = estimatedFreightCost + estimatedSurcharges + localHandlingUsd;
    const effectiveCostPerKg =
      totalGrossWeightKg > 0 ? estimatedTotalCost / totalGrossWeightKg : 0;

    const freightCostVnd = this.currencyTax.toVnd(estimatedFreightCost, 'USD', exchangeRateVnd);
    const surchargesVnd = this.currencyTax.toVnd(surchargesUsd, 'USD', exchangeRateVnd);
    const awbVnd = this.currencyTax.toVnd(safeAwb, awbCurrency, exchangeRateVnd);
    const localChargesVnd = awbVnd + localHandlingVnd;

    const freightVat = this.currencyTax.calculateVat(
      freightCostVnd + surchargesVnd,
      freightVatRate,
    );
    const localVat = this.currencyTax.calculateVat(localChargesVnd, localVatRate);

    const totalBeforeVatVnd = freightVat.netVnd + localVat.netVnd;
    const totalVatVnd = freightVat.vatAmountVnd + localVat.vatAmountVnd;
    const estimatedTotalVnd = totalBeforeVatVnd + totalVatVnd;

    const rateBreakComparisons: AirRateBreakComparison[] = (input.rateTiers ?? []).map((tier) => {
      const appliedWeightKg = Math.max(chargeableWeightKg, tier.minKg);
      const tierFreight = appliedWeightKg * Math.max(0, tier.ratePerKg);
      return {
        tierLabel: tier.label,
        minKg: tier.minKg,
        ratePerKg: tier.ratePerKg,
        appliedWeightKg,
        estimatedFreight: tierFreight,
        isCheaperThanCurrent:
          chargeableWeightKg > 0 && tierFreight > 0 && tierFreight < estimatedFreightCost,
      };
    });

    return {
      totalPackages,
      totalGrossWeightKg,
      totalVolumeCbm,
      volumetricWeightKg: roundedVolumetric,
      chargeableWeightKg,
      isVolumetricDominant,
      estimatedFreightCost,
      estimatedSurcharges,
      estimatedTotalCost,
      effectiveCostPerKg,
      exchangeRateVnd,
      freightCostVnd,
      freightVatVnd: freightVat.vatAmountVnd,
      surchargesUsd,
      surchargesVnd,
      localChargesVnd,
      localVatVnd: localVat.vatAmountVnd,
      totalBeforeVatVnd,
      totalVatVnd,
      estimatedTotalVnd,
      normalizedPackages: normalized,
      rateBreakComparisons,
    };
  }
}
