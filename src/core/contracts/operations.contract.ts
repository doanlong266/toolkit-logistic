import type { TransportMode } from './freight.contract';

export type LithiumUnCode = 'UN3480' | 'UN3481-PI966' | 'UN3481-PI967' | 'UN3090' | 'UN3091-PI969' | 'UN3091-PI970';

export interface LithiumDgInput {
  mode: TransportMode;
  unCode: LithiumUnCode;
  wattHoursPerBattery?: number;
  wattHoursPerCell?: number;
  lithiumGramsPerBattery?: number;
  lithiumGramsPerCell?: number;
  netBatteryWeightPerPkgKg: number;
}

export interface LithiumDgResult {
  unNumber: 'UN3480' | 'UN3481' | 'UN3090' | 'UN3091';
  packingInstruction: string;
  section: 'Section II (Miễn trừ một phần)' | 'Section IB' | 'Section IA (Class 9 Full DG)' | 'IMDG SP 188 (Miễn trừ đường biển)' | 'IMDG Class 9 (Hàng nguy hiểm đường biển)';
  airPassengerAllowed: boolean;
  airCargoOnly: boolean;
  requiresDgd: boolean;
  maxNetWeightPerPkgKg: number | null;
  requiredLabels: string[];
  requiredDocuments: string[];
  advisories: string[];
}

export interface ILithiumDgChecker {
  evaluate(input: LithiumDgInput): LithiumDgResult;
}

export type InsuranceClause = 'ICC-A' | 'ICC-C';

export interface CargoInsuranceInput {
  mode: TransportMode;
  invoiceValueUsd: number;
  freightAndOtherUsd: number;
  upliftPct: number;
  clause: InsuranceClause;
  premiumRatePct: number;
  minimumPremiumUsd: number;
  exchangeRateVnd: number;
  grossWeightKg: number;
  packageCount: number;
}

export interface CargoInsuranceResult {
  cifBaseUsd: number;
  insuredValueUsd: number;
  insuredValueVnd: number;
  premiumUsd: number;
  premiumVnd: number;
  carrierLiabilityLimitSdr: number;
  carrierLiabilityEstimateUsd: number;
  carrierLiabilityBasisLabel: string;
  protectionGapUsd: number;
}

export interface ICargoInsuranceCalculator {
  calculate(input: CargoInsuranceInput): CargoInsuranceResult;
}

export interface OpsShipmentMilestone {
  id: string;
  bookingOrBl: string;
  mode: TransportMode;
  route: string;
  etd: string;
  siCutoff: string;
  vgmCutoff: string;
  cyOrAirCutoff: string;
  eta: string;
  freeDays: number;
  notes: string;
}
