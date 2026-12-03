import type {
  AirCalculationInput,
  AirCalculationResult,
  AirRateBreakComparison,
  IFreightCalculationStrategy,
} from '../contracts/freight.contract';
import { UnitConverterService } from '../services/unit-converter.service';

/**
 * Air freight calculation strategy (IATA volumetric divisor + 0.5 kg rounding + rate-break check).
 */
export class AirFreightStrategy
  implements IFreightCalculationStrategy<AirCalculationInput, AirCalculationResult>
{
  readonly mode = 'air' as const;
  private readonly converter: UnitConverterService;

  constructor(converter: UnitConverterService) {
    this.converter = converter;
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
    const safeAwb = Math.max(0, input.awbFee || 0);

    const estimatedFreightCost = chargeableWeightKg * safeRate;
    const estimatedSurcharges =
      chargeableWeightKg * (safeFsc + safeSsc) + (totalPackages > 0 ? safeAwb : 0);
    const estimatedTotalCost = estimatedFreightCost + estimatedSurcharges;
    const effectiveCostPerKg =
      totalGrossWeightKg > 0 ? estimatedTotalCost / totalGrossWeightKg : 0;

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
      normalizedPackages: normalized,
      rateBreakComparisons,
    };
  }
}
