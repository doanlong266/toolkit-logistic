import type {
  ContainerFitItemResult,
  ContainerPlanResult,
  ContainerSpec,
  IContainerPlanner,
} from '../contracts/container.contract';
import type { CargoPackage, NormalizedPackage } from '../contracts/freight.contract';
import { UnitConverterService } from './unit-converter.service';

interface OrientationOption {
  label: string;
  l: number;
  w: number;
  h: number;
}

/**
 * Container load planning & orientation-aware carton fit service.
 */
export class ContainerPlannerService implements IContainerPlanner {
  private readonly converter: UnitConverterService;

  constructor(converter: UnitConverterService) {
    this.converter = converter;
  }

  evaluateContainer(container: ContainerSpec, packages: CargoPackage[]): ContainerPlanResult {
    const normalized = this.converter.normalizePackages(packages);

    let totalCargoCbm = 0;
    let totalCargoWeightKg = 0;
    const itemFits: ContainerFitItemResult[] = [];

    for (const item of normalized) {
      totalCargoCbm += item.totalVolumeCbm;
      totalCargoWeightKg += item.totalWeightKg;
      itemFits.push(this.calculateSingleItemFit(container, item));
    }

    const volumeUtilizationPct =
      container.practicalCapacityCbm > 0
        ? (totalCargoCbm / container.practicalCapacityCbm) * 100
        : 0;
    const weightUtilizationPct =
      container.maxPayloadKg > 0 ? (totalCargoWeightKg / container.maxPayloadKg) * 100 : 0;

    const isOvervolume = totalCargoCbm > container.practicalCapacityCbm;
    const isOverweight = totalCargoWeightKg > container.maxPayloadKg;

    const volRatio = container.practicalCapacityCbm > 0 ? totalCargoCbm / container.practicalCapacityCbm : 0;
    const wtRatio = container.maxPayloadKg > 0 ? totalCargoWeightKg / container.maxPayloadKg : 0;
    const estimatedContainersNeeded = Math.max(1, Math.ceil(Math.max(volRatio, wtRatio, 0)));

    let limitingFactor: ContainerPlanResult['limitingFactor'] = 'balanced';
    if (Math.abs(volumeUtilizationPct - weightUtilizationPct) > 8) {
      limitingFactor = volumeUtilizationPct > weightUtilizationPct ? 'volume' : 'weight';
    }

    let fitStatus: ContainerPlanResult['fitStatus'] = 'optimal';
    if (isOvervolume || isOverweight) {
      fitStatus = 'exceeded';
    } else if (volumeUtilizationPct > 90 || weightUtilizationPct > 90) {
      fitStatus = 'tight';
    }

    return {
      container,
      totalCargoCbm,
      totalCargoWeightKg,
      volumeUtilizationPct,
      weightUtilizationPct,
      limitingFactor,
      estimatedContainersNeeded: totalCargoCbm === 0 && totalCargoWeightKg === 0 ? 0 : estimatedContainersNeeded,
      isOverweight,
      isOvervolume,
      fitStatus,
      itemFits,
    };
  }

  recommendBestContainer(
    containers: ContainerSpec[],
    packages: CargoPackage[],
  ): ContainerPlanResult | null {
    const dryCandidates = containers.filter(
      (c) => c.category === 'dry' || c.category === 'high-cube',
    );
    if (dryCandidates.length === 0) {
      return null;
    }

    const evaluations = dryCandidates.map((c) => this.evaluateContainer(c, packages));
    const singleFits = evaluations.filter((e) => !e.isOvervolume && !e.isOverweight);

    if (singleFits.length > 0) {
      singleFits.sort((a, b) => a.container.practicalCapacityCbm - b.container.practicalCapacityCbm);
      return singleFits[0];
    }

    evaluations.sort((a, b) => a.estimatedContainersNeeded - b.estimatedContainersNeeded);
    return evaluations[0] ?? null;
  }

  private calculateSingleItemFit(
    container: ContainerSpec,
    item: NormalizedPackage,
  ): ContainerFitItemResult {
    const orientations = this.getAllowedOrientations(item);
    let bestCount = 0;
    let bestLabel = 'N/A';

    for (const o of orientations) {
      if (o.l <= 0 || o.w <= 0 || o.h <= 0) {
        continue;
      }
      const nx = Math.floor(container.internalLengthCm / o.l);
      const ny = Math.floor(container.internalWidthCm / o.w);
      const nz = item.stackable ? Math.floor(container.internalHeightCm / o.h) : 1;
      const fitByDim = nx * ny * nz;
      const fitByWeight =
        item.unitWeightKg > 0 ? Math.floor(container.maxPayloadKg / item.unitWeightKg) : fitByDim;
      const totalFit = Math.min(fitByDim, fitByWeight);

      if (totalFit > bestCount) {
        bestCount = totalFit;
        bestLabel = `${nx}D × ${ny}R × ${nz}C (${o.label})`;
      }
    }

    return {
      packageId: item.id,
      label: item.label,
      requestedQty: item.quantity,
      maxFitPerContainer: bestCount,
      bestOrientationLabel: bestLabel,
      volumePerItemCbm: item.unitVolumeCbm,
      weightPerItemKg: item.unitWeightKg,
    };
  }

  private getAllowedOrientations(item: NormalizedPackage): OrientationOption[] {
    const { lengthCm: l, widthCm: w, heightCm: h } = item;
    if (!item.stackable) {
      return [
        { label: 'Thẳng đứng (D×R)', l, w, h },
        { label: 'Xoay 90° (R×D)', l: w, w: l, h },
      ];
    }
    return [
      { label: 'D×R×C', l, w, h },
      { label: 'R×D×C', l: w, w: l, h },
      { label: 'D×C×R', l, w: h, h: w },
      { label: 'C×R×D', l: h, w, h: l },
    ];
  }
}
