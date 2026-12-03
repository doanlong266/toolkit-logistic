import type {
  IFreightCalculationStrategy,
  SeaLclCalculationInput,
  SeaLclCalculationResult,
} from '../contracts/freight.contract';
import { UnitConverterService } from '../services/unit-converter.service';

/**
 * Sea LCL freight calculation strategy using W/M (1 CBM = 1,000 kg) Revenue Ton basis.
 */
export class SeaLclStrategy
  implements IFreightCalculationStrategy<SeaLclCalculationInput, SeaLclCalculationResult>
{
  readonly mode = 'sea' as const;
  private readonly converter: UnitConverterService;

  constructor(converter: UnitConverterService) {
    this.converter = converter;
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

    const estimatedFreightCost = billableWm * Math.max(0, input.lclRatePerWm || 0);
    const localPerWm =
      Math.max(0, input.cfsFeePerWm || 0) + Math.max(0, input.thcFeePerWm || 0);
    const estimatedLocalCharges =
      billableWm * localPerWm + (totalPackages > 0 ? Math.max(0, input.docFee || 0) : 0);
    const estimatedTotalCost = estimatedFreightCost + estimatedLocalCharges;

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
