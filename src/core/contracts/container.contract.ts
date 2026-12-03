import type { CargoPackage } from './freight.contract';

export type ContainerCategory = 'dry' | 'high-cube' | 'reefer' | 'special';

export interface ContainerSpec {
  code: string;
  name: string;
  category: ContainerCategory;
  internalLengthCm: number;
  internalWidthCm: number;
  internalHeightCm: number;
  doorWidthCm: number;
  doorHeightCm: number;
  maxCapacityCbm: number;
  practicalCapacityCbm: number;
  tareWeightKg: number;
  maxPayloadKg: number;
  teu: number;
  notes: string;
}

export interface ContainerFitItemResult {
  packageId: string;
  label: string;
  requestedQty: number;
  maxFitPerContainer: number;
  bestOrientationLabel: string;
  volumePerItemCbm: number;
  weightPerItemKg: number;
}

export interface ContainerPlanResult {
  container: ContainerSpec;
  totalCargoCbm: number;
  totalCargoWeightKg: number;
  volumeUtilizationPct: number;
  weightUtilizationPct: number;
  limitingFactor: 'volume' | 'weight' | 'balanced';
  estimatedContainersNeeded: number;
  isOverweight: boolean;
  isOvervolume: boolean;
  fitStatus: 'optimal' | 'tight' | 'exceeded';
  itemFits: ContainerFitItemResult[];
}

export interface IContainerPlanner {
  evaluateContainer(container: ContainerSpec, packages: CargoPackage[]): ContainerPlanResult;
  recommendBestContainer(containers: ContainerSpec[], packages: CargoPackage[]): ContainerPlanResult | null;
}

export interface UldSpec {
  code: string;
  iataCode: string;
  name: string;
  type: 'container' | 'pallet';
  dimensionsCm: string;
  baseDimensionsCm: string;
  maxGrossWeightKg: number;
  tareWeightKg: number;
  maxPayloadKg: number;
  internalVolumeCbm: number;
  compatibleAircraft: string[];
  notes: string;
}
