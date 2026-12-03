import type {
  CargoInsuranceInput,
  CargoInsuranceResult,
  ICargoInsuranceCalculator,
} from '../contracts/operations.contract';

// Approximate 1 SDR ≈ 1.33 USD for carrier liability comparison
const USD_PER_SDR = 1.33;
const AIR_MONTREAL_SDR_PER_KG = 22;
const SEA_HAGUE_VISBY_SDR_PER_KG = 2;
const SEA_HAGUE_VISBY_SDR_PER_PKG = 666.67;

/**
 * Computes cargo insurance (110% CIF uplift) and compares against statutory carrier liability limits.
 */
export class CargoInsuranceService implements ICargoInsuranceCalculator {
  calculate(input: CargoInsuranceInput): CargoInsuranceResult {
    const invoice = Math.max(0, input.invoiceValueUsd || 0);
    const freight = Math.max(0, input.freightAndOtherUsd || 0);
    const cifBaseUsd = invoice + freight;

    const upliftPct = Math.max(100, input.upliftPct || 110);
    const insuredValueUsd = Math.round(cifBaseUsd * upliftPct) / 100;
    const exchangeRate = Math.max(1, input.exchangeRateVnd || 25450);
    const insuredValueVnd = Math.round(insuredValueUsd * exchangeRate);

    const ratePct = Math.max(0, input.premiumRatePct || 0);
    const rawPremiumUsd = (insuredValueUsd * ratePct) / 100;
    const premiumUsd =
      cifBaseUsd > 0
        ? Math.round(Math.max(rawPremiumUsd, Math.max(0, input.minimumPremiumUsd || 0)) * 100) / 100
        : 0;
    const premiumVnd = Math.round(premiumUsd * exchangeRate);

    const weightKg = Math.max(0, input.grossWeightKg || 0);
    const pkgCount = Math.max(0, Math.floor(input.packageCount || 0));

    let carrierLiabilityLimitSdr = 0;
    let carrierLiabilityBasisLabel = '';

    if (input.mode === 'air') {
      carrierLiabilityLimitSdr = weightKg * AIR_MONTREAL_SDR_PER_KG;
      carrierLiabilityBasisLabel = `Công ước Montreal (${AIR_MONTREAL_SDR_PER_KG} SDR / kg)`;
    } else {
      const byWeight = weightKg * SEA_HAGUE_VISBY_SDR_PER_KG;
      const byPkg = pkgCount * SEA_HAGUE_VISBY_SDR_PER_PKG;
      carrierLiabilityLimitSdr = Math.max(byWeight, byPkg);
      carrierLiabilityBasisLabel = `Quy tắc Hague-Visby (max ${SEA_HAGUE_VISBY_SDR_PER_KG} SDR/kg hoặc ${SEA_HAGUE_VISBY_SDR_PER_PKG} SDR/kiện)`;
    }

    const carrierLiabilityEstimateUsd = carrierLiabilityLimitSdr * USD_PER_SDR;
    const protectionGapUsd = Math.max(0, insuredValueUsd - carrierLiabilityEstimateUsd);

    return {
      cifBaseUsd,
      insuredValueUsd,
      insuredValueVnd,
      premiumUsd,
      premiumVnd,
      carrierLiabilityLimitSdr,
      carrierLiabilityEstimateUsd,
      carrierLiabilityBasisLabel,
      protectionGapUsd,
    };
  }
}
