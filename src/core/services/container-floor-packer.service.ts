import type {
  ContainerSpec,
  FloorPlacedItem,
  FloorPlanResult,
  IFloorPacker,
} from '../contracts/container.contract';

interface StripCandidate {
  items: FloorPlacedItem[];
  uprightCount: number;
  rotatedCount: number;
}

/**
 * 2D mixed-orientation (0 deg + 90 deg) container floor packer.
 * Evaluates pure grids and horizontal/vertical 2-strip splits to maximize items per layer.
 */
export class ContainerFloorPackerService implements IFloorPacker {
  packFloor(
    container: ContainerSpec,
    itemLengthCm: number,
    itemWidthCm: number,
    itemHeightCm: number,
    stackable: boolean,
    maxItemsToPlace?: number,
  ): FloorPlanResult {
    const L = Math.max(1, container.internalLengthCm);
    const W = Math.max(1, container.internalWidthCm);
    const H = Math.max(1, container.internalHeightCm);
    const a = Math.max(0.1, itemLengthCm);
    const b = Math.max(0.1, itemWidthCm);
    const h = Math.max(0.1, itemHeightCm);

    if (h > H) {
      return {
        containerLengthCm: L,
        containerWidthCm: W,
        itemLengthCm: a,
        itemWidthCm: b,
        maxPerLayer: 0,
        placedCount: 0,
        uprightCount: 0,
        rotatedCount: 0,
        floorUtilizationPct: 0,
        emptyFloorPct: 100,
        layersFit: 0,
        placedItems: [],
      };
    }

    const candidates: StripCandidate[] = [
      // Horizontal split: 0° rows at top, 90° rows at bottom (like 4 upright + 5 rotated in 20DC)
      ...this.buildHorizontalSplitCandidates(L, W, a, b),
      // Vertical split: 0° columns on left, 90° columns on right
      ...this.buildVerticalSplitCandidates(L, W, a, b),
    ];

    candidates.sort((c1, c2) => {
      const diff = c2.items.length - c1.items.length;
      if (diff !== 0) return diff;
      const c1Pure = c1.uprightCount === 0 || c1.rotatedCount === 0 ? 1 : 0;
      const c2Pure = c2.uprightCount === 0 || c2.rotatedCount === 0 ? 1 : 0;
      return c2Pure - c1Pure;
    });

    const best = candidates[0] ?? { items: [], uprightCount: 0, rotatedCount: 0 };
    const maxPerLayer = best.items.length;
    const limit =
      maxItemsToPlace !== undefined ? Math.max(0, Math.min(maxPerLayer, maxItemsToPlace)) : maxPerLayer;

    const placedItems = best.items.slice(0, limit).map((item, idx) => ({
      ...item,
      index: idx + 1,
    }));

    const uprightCount = placedItems.filter((i) => i.rotationDeg === 0).length;
    const rotatedCount = placedItems.filter((i) => i.rotationDeg === 90).length;
    const usedArea = placedItems.reduce((sum, i) => sum + i.widthCm * i.heightCm, 0);
    const totalArea = L * W;
    const floorUtilizationPct = totalArea > 0 ? Math.min(100, (usedArea / totalArea) * 100) : 0;
    const emptyFloorPct = Math.max(0, 100 - floorUtilizationPct);
    const layersFit = stackable ? Math.max(1, Math.floor(H / h)) : 1;

    return {
      containerLengthCm: L,
      containerWidthCm: W,
      itemLengthCm: a,
      itemWidthCm: b,
      maxPerLayer,
      placedCount: placedItems.length,
      uprightCount,
      rotatedCount,
      floorUtilizationPct,
      emptyFloorPct,
      layersFit,
      placedItems,
    };
  }

  private buildHorizontalSplitCandidates(
    L: number,
    W: number,
    a: number,
    b: number,
  ): StripCandidate[] {
    const results: StripCandidate[] = [];

    // Case A: top rows are 0° (a × b), bottom rows are 90° (b × a)
    const maxTopRows0 = Math.floor(W / b);
    for (let r0 = 0; r0 <= maxTopRows0; r0++) {
      const items: FloorPlacedItem[] = [];
      const cols0 = Math.floor(L / a);
      for (let r = 0; r < r0; r++) {
        for (let c = 0; c < cols0; c++) {
          items.push({
            index: 0,
            xCm: c * a,
            yCm: r * b,
            widthCm: a,
            heightCm: b,
            rotationDeg: 0,
          });
        }
      }
      const remW = W - r0 * b;
      const rows90 = Math.floor(remW / a);
      const cols90 = Math.floor(L / b);
      for (let r = 0; r < rows90; r++) {
        for (let c = 0; c < cols90; c++) {
          items.push({
            index: 0,
            xCm: c * b,
            yCm: r0 * b + r * a,
            widthCm: b,
            heightCm: a,
            rotationDeg: 90,
          });
        }
      }
      results.push({
        items,
        uprightCount: r0 * cols0,
        rotatedCount: rows90 * cols90,
      });
    }

    return results;
  }

  private buildVerticalSplitCandidates(
    L: number,
    W: number,
    a: number,
    b: number,
  ): StripCandidate[] {
    const results: StripCandidate[] = [];

    // Left cols are 0° (a × b), right cols are 90° (b × a)
    const maxLeftCols0 = Math.floor(L / a);
    for (let c0 = 0; c0 <= maxLeftCols0; c0++) {
      const items: FloorPlacedItem[] = [];
      const rows0 = Math.floor(W / b);
      for (let r = 0; r < rows0; r++) {
        for (let c = 0; c < c0; c++) {
          items.push({
            index: 0,
            xCm: c * a,
            yCm: r * b,
            widthCm: a,
            heightCm: b,
            rotationDeg: 0,
          });
        }
      }
      const remL = L - c0 * a;
      const cols90 = Math.floor(remL / b);
      const rows90 = Math.floor(W / a);
      for (let r = 0; r < rows90; r++) {
        for (let c = 0; c < cols90; c++) {
          items.push({
            index: 0,
            xCm: c0 * a + c * b,
            yCm: r * a,
            widthCm: b,
            heightCm: a,
            rotationDeg: 90,
          });
        }
      }
      results.push({
        items,
        uprightCount: c0 * rows0,
        rotatedCount: cols90 * rows90,
      });
    }

    return results;
  }
}
