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

export interface FloorPlacedItem {
  index: number;
  xCm: number;
  yCm: number;
  widthCm: number;
  heightCm: number;
  rotationDeg: 0 | 90;
}

export interface FloorPlanResult {
  containerLengthCm: number;
  containerWidthCm: number;
  itemLengthCm: number;
  itemWidthCm: number;
  maxPerLayer: number;
  placedCount: number;
  uprightCount: number;
  rotatedCount: number;
  floorUtilizationPct: number;
  emptyFloorPct: number;
  layersFit: number;
  placedItems: FloorPlacedItem[];
}

export interface IFloorPacker {
  packFloor(
    container: ContainerSpec,
    itemLengthCm: number,
    itemWidthCm: number,
    itemHeightCm: number,
    stackable: boolean,
    maxItemsToPlace?: number,
  ): FloorPlanResult;
}

export interface UldSpec {
  code: string;
  iataCode: string;
  name: string;
  type: 'container' | 'pallet';
  dimensionsCm: string;
  baseDimensionsCm: string;
  outerWidthCm: number;
  baseWidthCm: number;
  outerHeightCm: number;
  bevelHeightCm: number;
  hasBevel: boolean;
  maxGrossWeightKg: number;
  tareWeightKg: number;
  maxPayloadKg: number;
  internalVolumeCbm: number;
  compatibleAircraft: string[];
  notes: string;
}

export interface UldCrossSectionItem {
  index: number;
  layer: number;
  xCm: number;
  bottomCm: number;
  widthCm: number;
  heightCm: number;
}

export interface UldCrossSectionResult {
  uld: UldSpec;
  itemWidthCm: number;
  itemHeightCm: number;
  usableHeightCm: number;
  totalStackHeightCm: number;
  layersUsed: number;
  bottomLayerCount: number;
  upperLayerCount: number;
  placedItems: UldCrossSectionItem[];
}

export interface IUldPacker {
  packCrossSection(
    uld: UldSpec,
    itemWidthCm: number,
    itemHeightCm: number,
    stackable: boolean,
  ): UldCrossSectionResult;
}
