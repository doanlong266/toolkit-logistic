import { describe, expect, it } from 'vitest';
import type { CargoPackage } from '../contracts/freight.contract';
import { CONTAINERS_DATA } from '../data/containers.data';
import { ContainerPlannerService } from '../services/container-planner.service';
import { DemurrageService } from '../services/demurrage.service';
import { FreightCalculatorService } from '../services/freight-calculator.service';
import { UnitConverterService } from '../services/unit-converter.service';
import { AirFreightStrategy } from '../strategies/air-freight.strategy';
import { SeaLclStrategy } from '../strategies/sea-lcl.strategy';

const converter = new UnitConverterService();
const freightService = new FreightCalculatorService(
  new AirFreightStrategy(converter),
  new SeaLclStrategy(converter),
);
const containerPlanner = new ContainerPlannerService(converter);
const demurrageService = new DemurrageService();

describe('UnitConverterService', () => {
  it('rounds air weights up to nearest 0.5 kg per IATA standard', () => {
    expect(converter.roundToHalfKg(12.0)).toBe(12);
    expect(converter.roundToHalfKg(12.01)).toBe(12.5);
    expect(converter.roundToHalfKg(12.5)).toBe(12.5);
    expect(converter.roundToHalfKg(12.51)).toBe(13);
  });

  it('converts inches and lbs accurately', () => {
    expect(converter.toCentimeters(10, 'inch')).toBeCloseTo(25.4, 4);
    expect(converter.toKilograms(100, 'lbs')).toBeCloseTo(45.3592, 3);
  });
});

describe('AirFreightStrategy', () => {
  it('picks volumetric weight when cargo is bulky and flags cheaper rate break', () => {
    const packages: CargoPackage[] = [
      {
        id: '1',
        label: 'Garment Cartons',
        quantity: 10,
        length: 60,
        width: 40,
        height: 40,
        lengthUnit: 'cm',
        weightPerUnit: 8,
        weightUnit: 'kg',
        stackable: true,
      },
    ];

    // Total gross = 80kg; Vol = 10 * 96,000 / 6000 = 160kg
    const result = freightService.calculateAir({
      packages,
      divisor: 6000,
      ratePerKg: 3.2,
      fuelSurchargePerKg: 0.5,
      securitySurchargePerKg: 0.15,
      awbFee: 35,
      rateTiers: [
        { label: '+100 kg', minKg: 100, ratePerKg: 3.2 },
        { label: '+300 kg', minKg: 300, ratePerKg: 1.6 },
      ],
    });

    expect(result.totalGrossWeightKg).toBe(80);
    expect(result.volumetricWeightKg).toBe(160);
    expect(result.chargeableWeightKg).toBe(160);
    expect(result.isVolumetricDominant).toBe(true);
    expect(result.estimatedFreightCost).toBeCloseTo(512, 2);
    // 300 * 1.6 = 480 < 512 -> cheaper!
    expect(result.rateBreakComparisons[1].isCheaperThanCurrent).toBe(true);
  });
});

describe('SeaLclStrategy & ContainerPlannerService', () => {
  it('applies minimum 1 W/M and selects weight when dense cargo > 1 ton/CBM', () => {
    const heavyCargo: CargoPackage[] = [
      {
        id: 'h1',
        label: 'Steel Parts',
        quantity: 2,
        length: 100,
        width: 100,
        height: 50,
        lengthUnit: 'cm',
        weightPerUnit: 1200,
        weightUnit: 'kg',
        stackable: false,
      },
    ];

    const lcl = freightService.calculateSeaLcl({
      packages: heavyCargo,
      lclRatePerWm: 40,
      docFee: 45,
      cfsFeePerWm: 22,
      thcFeePerWm: 18,
      minimumWm: 1,
    });

    expect(lcl.totalVolumeCbm).toBeCloseTo(1, 3);
    expect(lcl.totalGrossWeightTon).toBeCloseTo(2.4, 3);
    expect(lcl.billingBasis).toBe('weight');
    expect(lcl.billableWm).toBeCloseTo(2.4, 3);
    expect(lcl.estimatedFreightCost).toBeCloseTo(96, 2);
  });

  it('recommends 40HC when cargo volume is 60 CBM', () => {
    const bulky: CargoPackage[] = [
      {
        id: 'b1',
        label: 'Furniture',
        quantity: 100,
        length: 100,
        width: 60,
        height: 100,
        lengthUnit: 'cm',
        weightPerUnit: 150,
        weightUnit: 'kg',
        stackable: true,
      },
    ];

    const best = containerPlanner.recommendBestContainer(CONTAINERS_DATA, bulky);
    expect(best?.container.code).toBe("40'HC");
    expect(best?.fitStatus).toBe('optimal');
  });
});

describe('DemurrageService', () => {
  it('calculates progressive tiers accurately after free time', () => {
    const res = demurrageService.calculate({
      mode: 'sea',
      chargeType: 'demurrage',
      startDate: '2026-12-01',
      endDate: '2026-12-12', // 12 inclusive days
      freeDays: 5, // 7 chargeable days: 4 days in tier1 (1-4), 3 days in tier2 (5-9)
      excludeWeekendsInFreeTime: false,
      quantity: 2,
      currency: 'USD',
      tiers: [
        { id: 't1', fromDay: 1, toDay: 4, ratePerDay: 30 },
        { id: 't2', fromDay: 5, toDay: 9, ratePerDay: 55 },
      ],
    });

    expect(res.totalCalendarDays).toBe(12);
    expect(res.chargeableDays).toBe(7);
    // (4 * 30 * 2) + (3 * 55 * 2) = 240 + 330 = 570
    expect(res.totalAmount).toBe(570);
  });
});
