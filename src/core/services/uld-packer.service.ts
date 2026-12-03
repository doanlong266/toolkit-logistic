import type {
  IUldPacker,
  UldCrossSectionItem,
  UldCrossSectionResult,
  UldSpec,
} from '../contracts/container.contract';

const WALL_THICKNESS_CM = 3.0;

/**
 * Computes 2D cross-section stacking inside contoured/rectangular Air Freight ULDs.
 */
export class UldPackerService implements IUldPacker {
  packCrossSection(
    uld: UldSpec,
    itemWidthCm: number,
    itemHeightCm: number,
    stackable: boolean,
  ): UldCrossSectionResult {
    const safeW = Math.max(1, itemWidthCm || 1);
    const safeH = Math.max(1, itemHeightCm || 1);
    const usableHeightCm = Math.max(1, uld.outerHeightCm - WALL_THICKNESS_CM * 2);
    const rightInnerCm = uld.outerWidthCm - WALL_THICKNESS_CM;
    const baseLeftInnerCm = uld.outerWidthCm - uld.baseWidthCm + WALL_THICKNESS_CM;

    const maxLayers = stackable ? Math.floor(usableHeightCm / safeH) : Math.min(1, Math.floor(usableHeightCm / safeH));
    const placedItems: UldCrossSectionItem[] = [];

    let prevLayerLeftCm = baseLeftInnerCm;
    let indexCounter = 1;

    for (let layer = 1; layer <= maxLayers; layer++) {
      const bottomCm = (layer - 1) * safeH;
      // Compute left wall X at bottom of this layer (sloped bevel if within bevelHeightCm)
      const leftWallAtBottom = this.getLeftInnerEdgeAtHeight(uld, bottomCm, baseLeftInnerCm);
      // Stacked items must sit supported by base/lower layer (cannot overhang left of prevLayerLeftCm)
      const effectiveLeft = layer === 1 ? leftWallAtBottom : Math.max(leftWallAtBottom, prevLayerLeftCm);
      const availableWidth = Math.max(0, rightInnerCm - effectiveLeft);
      const cols = Math.floor(availableWidth / safeW);

      if (cols <= 0) {
        break;
      }

      // Align right against the vertical right wall for stable ULD loading
      const startX = rightInnerCm - cols * safeW;
      prevLayerLeftCm = startX;

      for (let c = 0; c < cols; c++) {
        placedItems.push({
          index: indexCounter++,
          layer,
          xCm: startX + c * safeW,
          bottomCm,
          widthCm: safeW,
          heightCm: safeH,
        });
      }
    }

    const bottomLayerCount = placedItems.filter((i) => i.layer === 1).length;
    const upperLayerCount = placedItems.filter((i) => i.layer > 1).length;
    const layersUsed = placedItems.length > 0 ? Math.max(...placedItems.map((i) => i.layer)) : 0;

    return {
      uld,
      itemWidthCm: safeW,
      itemHeightCm: safeH,
      usableHeightCm,
      totalStackHeightCm: layersUsed * safeH,
      layersUsed,
      bottomLayerCount,
      upperLayerCount,
      placedItems,
    };
  }

  private getLeftInnerEdgeAtHeight(
    uld: UldSpec,
    heightFromFloorCm: number,
    baseLeftInnerCm: number,
  ): number {
    if (!uld.hasBevel || uld.bevelHeightCm <= 0 || heightFromFloorCm >= uld.bevelHeightCm) {
      return uld.hasBevel && heightFromFloorCm < uld.bevelHeightCm
        ? baseLeftInnerCm
        : WALL_THICKNESS_CM;
    }
    const t = Math.max(0, Math.min(1, heightFromFloorCm / uld.bevelHeightCm));
    return baseLeftInnerCm + (WALL_THICKNESS_CM - baseLeftInnerCm) * t;
  }
}
