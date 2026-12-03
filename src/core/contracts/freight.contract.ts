import type { CurrencyCode, VatRate } from '../services/currency-tax.service';

export type TransportMode = 'air' | 'sea';

export type LengthUnit = 'cm' | 'm' | 'inch';
export type WeightUnit = 'kg' | 'lbs';

export interface CargoPackage {
  id: string;
  label: string;
  quantity: number;
  length: number;
  width: number;
  height: number;
  lengthUnit: LengthUnit;
  weightPerUnit: number;
  weightUnit: WeightUnit;
  stackable: boolean;
}

export interface NormalizedPackage {
  id: string;
  label: string;
  quantity: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  unitVolumeCbm: number;
  totalVolumeCbm: number;
  unitWeightKg: number;
  totalWeightKg: number;
  stackable: boolean;
}

export interface AirRateBreakTier {
  label: string;
  minKg: number;
  ratePerKg: number;
}

export interface AirCalculationInput {
  packages: CargoPackage[];
  divisor: 6000 | 5000 | 4000;
  ratePerKg: number;
  fuelSurchargePerKg: number;
  securitySurchargePerKg: number;
  awbFee: number;
  awbCurrency?: CurrencyCode;
  localHandlingPerKgVnd?: number;
  exchangeRateVnd?: number;
  freightVatRate?: VatRate;
  localVatRate?: VatRate;
  rateTiers?: AirRateBreakTier[];
}

export interface AirRateBreakComparison {
  tierLabel: string;
  minKg: number;
  ratePerKg: number;
  appliedWeightKg: number;
  estimatedFreight: number;
  isCheaperThanCurrent: boolean;
}

export interface AirCalculationResult {
  totalPackages: number;
  totalGrossWeightKg: number;
  totalVolumeCbm: number;
  volumetricWeightKg: number;
  chargeableWeightKg: number;
  isVolumetricDominant: boolean;
  estimatedFreightCost: number;
  estimatedSurcharges: number;
  estimatedTotalCost: number;
  effectiveCostPerKg: number;
  exchangeRateVnd: number;
  freightCostVnd: number;
  freightVatVnd: number;
  surchargesUsd: number;
  surchargesVnd: number;
  localChargesVnd: number;
  localVatVnd: number;
  totalBeforeVatVnd: number;
  totalVatVnd: number;
  estimatedTotalVnd: number;
  normalizedPackages: NormalizedPackage[];
  rateBreakComparisons: AirRateBreakComparison[];
}

export interface SeaLclCalculationInput {
  packages: CargoPackage[];
  lclRatePerWm: number;
  docFee: number;
  cfsFeePerWm: number;
  thcFeePerWm: number;
  minimumWm: number;
  localCurrency?: CurrencyCode;
  exchangeRateVnd?: number;
  freightVatRate?: VatRate;
  localVatRate?: VatRate;
}

export interface SeaLclCalculationResult {
  totalPackages: number;
  totalGrossWeightKg: number;
  totalGrossWeightTon: number;
  totalVolumeCbm: number;
  revenueTonWm: number;
  billableWm: number;
  billingBasis: 'volume' | 'weight';
  estimatedFreightCost: number;
  estimatedLocalCharges: number;
  estimatedTotalCost: number;
  exchangeRateVnd: number;
  freightCostVnd: number;
  freightVatVnd: number;
  localChargesVnd: number;
  localVatVnd: number;
  totalBeforeVatVnd: number;
  totalVatVnd: number;
  estimatedTotalVnd: number;
  recommendedContainerCode: string;
  shouldConsiderFcl: boolean;
  normalizedPackages: NormalizedPackage[];
}

export interface SeaFclCalculationInput {
  containerCode: string;
  containerCount: number;
  oceanFreightPerContUsd: number;
  carrierSurchargesPerContUsd: number;
  localCurrency: CurrencyCode;
  thcPerCont: number;
  sealFeePerCont: number;
  blDocFee: number;
  truckingVnd: number;
  customsFeeVnd: number;
  exchangeRateVnd: number;
  freightVatRate: VatRate;
  localVatRate: VatRate;
  lclCompareRatePerWmUsd?: number;
  lclCompareLocalPerWmVnd?: number;
}

export interface SeaFclCalculationResult {
  containerCode: string;
  containerCount: number;
  freightAndSurchargesUsd: number;
  freightAndSurchargesVnd: number;
  freightVatVnd: number;
  localPortChargesVnd: number;
  truckingAndCustomsVnd: number;
  localAndInlandVnd: number;
  localVatVnd: number;
  totalBeforeVatVnd: number;
  totalVatVnd: number;
  estimatedTotalVnd: number;
  estimatedTotalUsd: number;
  breakEvenCbm: number | null;
}

export interface IFreightCalculationStrategy<TInput, TResult> {
  readonly mode: TransportMode;
  calculate(input: TInput): TResult;
}

export interface IUnitConverter {
  toCentimeters(value: number, unit: LengthUnit): number;
  toKilograms(value: number, unit: WeightUnit): number;
  calculateVolumeCbm(lengthCm: number, widthCm: number, heightCm: number): number;
  roundToHalfKg(weightKg: number): number;
}
