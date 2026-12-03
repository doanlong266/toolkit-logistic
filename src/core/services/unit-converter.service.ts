import type {
  CargoPackage,
  IUnitConverter,
  LengthUnit,
  NormalizedPackage,
  WeightUnit,
} from '../contracts/freight.contract';

const CM_PER_INCH = 2.54;
const CM_PER_METER = 100;
const KG_PER_LB = 0.45359237;
const CUBIC_CM_PER_CBM = 1_000_000;

/**
 * Pure unit conversion utility following Single Responsibility Principle.
 */
export class UnitConverterService implements IUnitConverter {
  toCentimeters(value: number, unit: LengthUnit): number {
    const safeValue = Math.max(0, Number.isFinite(value) ? value : 0);
    switch (unit) {
      case 'cm':
        return safeValue;
      case 'm':
        return safeValue * CM_PER_METER;
      case 'inch':
        return safeValue * CM_PER_INCH;
    }
  }

  toKilograms(value: number, unit: WeightUnit): number {
    const safeValue = Math.max(0, Number.isFinite(value) ? value : 0);
    switch (unit) {
      case 'kg':
        return safeValue;
      case 'lbs':
        return safeValue * KG_PER_LB;
    }
  }

  calculateVolumeCbm(lengthCm: number, widthCm: number, heightCm: number): number {
    return (Math.max(0, lengthCm) * Math.max(0, widthCm) * Math.max(0, heightCm)) / CUBIC_CM_PER_CBM;
  }

  /**
   * IATA standard air freight rounding: rounds up to nearest 0.5 kg.
   */
  roundToHalfKg(weightKg: number): number {
    const safeWeight = Math.max(0, Number.isFinite(weightKg) ? weightKg : 0);
    return Math.ceil(safeWeight * 2 - 1e-9) / 2;
  }

  normalizePackages(packages: CargoPackage[]): NormalizedPackage[] {
    return packages.map((pkg) => {
      const qty = Math.max(0, Math.floor(pkg.quantity || 0));
      const lengthCm = this.toCentimeters(pkg.length, pkg.lengthUnit);
      const widthCm = this.toCentimeters(pkg.width, pkg.lengthUnit);
      const heightCm = this.toCentimeters(pkg.height, pkg.lengthUnit);
      const unitVolumeCbm = this.calculateVolumeCbm(lengthCm, widthCm, heightCm);
      const unitWeightKg = this.toKilograms(pkg.weightPerUnit, pkg.weightUnit);

      return {
        id: pkg.id,
        label: pkg.label,
        quantity: qty,
        lengthCm,
        widthCm,
        heightCm,
        unitVolumeCbm,
        totalVolumeCbm: unitVolumeCbm * qty,
        unitWeightKg,
        totalWeightKg: unitWeightKg * qty,
        stackable: pkg.stackable,
      };
    });
  }
}
