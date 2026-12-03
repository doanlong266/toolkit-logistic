import { describe, expect, it } from 'vitest';
import type { CargoPackage } from '../contracts/freight.contract';
import { CONTAINERS_DATA } from '../data/containers.data';
import { ULDS_DATA } from '../data/ulds.data';
import { CargoInsuranceService } from '../services/cargo-insurance.service';
import { ContainerFloorPackerService } from '../services/container-floor-packer.service';
import { ContainerPlannerService } from '../services/container-planner.service';
import { CurrencyTaxService } from '../services/currency-tax.service';
import { CustomsEcusService } from '../services/customs-ecus.service';
import { DemurrageService } from '../services/demurrage.service';
import { FreightCalculatorService } from '../services/freight-calculator.service';
import { LithiumDgService } from '../services/lithium-dg.service';
import { ReferenceService } from '../services/reference.service';
import { UldPackerService } from '../services/uld-packer.service';
import { UnitConverterService } from '../services/unit-converter.service';
import { AirFreightStrategy } from '../strategies/air-freight.strategy';
import { SeaLclStrategy } from '../strategies/sea-lcl.strategy';

const converter = new UnitConverterService();
const currencyTax = new CurrencyTaxService();
const freightService = new FreightCalculatorService(
  new AirFreightStrategy(converter, currencyTax),
  new SeaLclStrategy(converter, currencyTax),
);
const containerPlanner = new ContainerPlannerService(converter);
const floorPacker = new ContainerFloorPackerService();
const uldPacker = new UldPackerService();
const demurrageService = new DemurrageService(currencyTax);
const customsService = new CustomsEcusService();
const lithiumChecker = new LithiumDgService();
const insuranceService = new CargoInsuranceService();

describe('UnitConverterService & CurrencyTaxService', () => {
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

  it('converts USD to VND and calculates Vietnamese VAT accurately', () => {
    expect(currencyTax.toVnd(100, 'USD', 25000)).toBe(2500000);
    expect(currencyTax.toVnd(550000, 'VND', 25000)).toBe(550000);
    const vat = currencyTax.calculateVat(1000000, 8);
    expect(vat.vatAmountVnd).toBe(80000);
    expect(vat.grossVnd).toBe(1080000);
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
    expect(result.rateBreakComparisons[1].isCheaperThanCurrent).toBe(true);
  });

  it('calculates Vietnam air terminal VND charges and separate VAT rates', () => {
    const packages: CargoPackage[] = [
      {
        id: 'air-vn',
        label: 'Electronics',
        quantity: 1,
        length: 100,
        width: 60,
        height: 50,
        lengthUnit: 'cm',
        weightPerUnit: 100,
        weightUnit: 'kg',
        stackable: true,
      },
    ];

    const result = freightService.calculateAir({
      packages,
      divisor: 6000,
      ratePerKg: 3,
      fuelSurchargePerKg: 0.5,
      securitySurchargePerKg: 0.5,
      awbFee: 800000,
      awbCurrency: 'VND',
      localHandlingPerKgVnd: 2000,
      exchangeRateVnd: 25000,
      freightVatRate: 0,
      localVatRate: 8,
    });

    // CW = 100kg. Freight = $300 = 7,500,000 VND; FSC+SSC = $100 = 2,500,000 VND (0% VAT)
    // Local = 800,000 + 100*2,000 = 1,000,000 VND (8% VAT = 80,000 VND)
    expect(result.freightCostVnd).toBe(7500000);
    expect(result.surchargesVnd).toBe(2500000);
    expect(result.localChargesVnd).toBe(1000000);
    expect(result.localVatVnd).toBe(80000);
    expect(result.estimatedTotalVnd).toBe(11080000);
  });
});

describe('SeaLclStrategy & ContainerPlannerService', () => {
  it('applies minimum 1 W/M and supports VND local charges with VAT', () => {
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
      docFee: 1000000,
      cfsFeePerWm: 500000,
      thcFeePerWm: 500000,
      minimumWm: 1,
      localCurrency: 'VND',
      exchangeRateVnd: 25000,
      freightVatRate: 0,
      localVatRate: 8,
    });

    // Billable = 2.4 W/M; O/F = 2.4 * 40 = $96 = 2,400,000 VND (0% VAT)
    // Local = 2.4 * 1,000,000 + 1,000,000 = 3,400,000 VND (8% VAT = 272,000 VND)
    expect(lcl.billableWm).toBeCloseTo(2.4, 3);
    expect(lcl.freightCostVnd).toBe(2400000);
    expect(lcl.localChargesVnd).toBe(3400000);
    expect(lcl.localVatVnd).toBe(272000);
    expect(lcl.estimatedTotalVnd).toBe(6072000);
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
  it('calculates progressive tiers and VAT after free time', () => {
    const res = demurrageService.calculate({
      mode: 'sea',
      chargeType: 'demurrage',
      startDate: '2026-12-01',
      endDate: '2026-12-12',
      freeDays: 5,
      excludeWeekendsInFreeTime: false,
      quantity: 2,
      currency: 'USD',
      exchangeRateVnd: 25000,
      vatRate: 8,
      tiers: [
        { id: 't1', fromDay: 1, toDay: 4, ratePerDay: 30 },
        { id: 't2', fromDay: 5, toDay: 9, ratePerDay: 55 },
      ],
    });

    expect(res.totalCalendarDays).toBe(12);
    expect(res.chargeableDays).toBe(7);
    expect(res.totalAmount).toBe(570);
    expect(res.subtotalBeforeVatVnd).toBe(14250000);
    expect(res.vatAmountVnd).toBe(1140000);
    expect(res.totalAfterVatVnd).toBe(15390000);
  });
});

describe('CustomsEcusService', () => {
  it('allocates FOB freight to customs value and computes cascading NK + TTDB + VAT taxes', () => {
    const res = customsService.calculate(
      {
        direction: 'import',
        procedureCode: 'A11',
        officeCode: '02CI',
        warehouseCode: '02CIS01',
        transportMethodCode: '2',
        blOrAwbNo: 'COSU6391827361',
        incotermCode: 'FOB',
        invoiceCurrency: 'USD',
        customsExchangeRateVnd: 25000,
        freightInvoiceCurrency: 500,
        insuranceInvoiceCurrency: 0,
        otherAdjustmentInvoiceCurrency: 0,
      },
      [
        {
          id: 'c1',
          description: 'May bom cong nghiep',
          hsCode: '84137099',
          originCountry: 'CN',
          quantity: 10,
          unit: 'PCE',
          unitPriceInvoice: 950,
          importExportTaxRate: 10,
          specialConsumptionTaxRate: 0,
          envTaxPerUnitVnd: 0,
          vatRate: 8,
        },
      ],
    );

    // Invoice = $9,500 + Freight $500 = $10,000 * 25,000 = 250,000,000 VND
    // NK 10% = 25,000,000 VND; VAT 8% on (250M + 25M = 275M) = 22,000,000 VND
    expect(res.totalCustomsValueVnd).toBe(250000000);
    expect(res.totalImportExportTaxVnd).toBe(25000000);
    expect(res.totalVatVnd).toBe(22000000);
    expect(res.grandTotalTaxVnd).toBe(47000000);
    expect(res.issues.length).toBe(0);
  });

  it('flags missing freight on FOB import and invalid HS code length', () => {
    const res = customsService.calculate(
      {
        direction: 'import',
        procedureCode: 'A11',
        officeCode: '02CI',
        warehouseCode: '',
        transportMethodCode: '2',
        blOrAwbNo: '',
        incotermCode: 'FOB',
        invoiceCurrency: 'USD',
        customsExchangeRateVnd: 25000,
        freightInvoiceCurrency: 0,
        insuranceInvoiceCurrency: 0,
        otherAdjustmentInvoiceCurrency: 0,
      },
      [
        {
          id: 'c2',
          description: 'Test Item',
          hsCode: '8413',
          originCountry: 'CHN',
          quantity: 1,
          unit: 'PCE',
          unitPriceInvoice: 100,
          importExportTaxRate: 0,
          specialConsumptionTaxRate: 0,
          envTaxPerUnitVnd: 0,
          vatRate: 8,
        },
      ],
    );

    expect(res.issues.some((i) => i.id === 'missing-bl')).toBe(true);
    expect(res.issues.some((i) => i.id === 'missing-wh')).toBe(true);
    expect(res.issues.some((i) => i.id === 'missing-freight-fob')).toBe(true);
    expect(res.issues.some((i) => i.id === 'hs-c2')).toBe(true);
  });
});

describe('ContainerFloorPackerService', () => {
  it('finds optimal mixed 0° + 90° layout (4 + 5 = 9 pallets of 120x100cm in 20DC)', () => {
    const dc20 = CONTAINERS_DATA.find((c) => c.code === "20'DC")!;
    const floorPlan = floorPacker.packFloor(dc20, 120, 100, 110, false);

    expect(floorPlan.maxPerLayer).toBe(9);
    expect(floorPlan.uprightCount).toBe(4);
    expect(floorPlan.rotatedCount).toBe(5);
    expect(floorPlan.floorUtilizationPct).toBeGreaterThan(77);
  });
});

describe('UldPackerService', () => {
  it('stacks 2 layers of 3 cartons (48x60cm) inside LD3/AKE bevel contour', () => {
    const ld3 = ULDS_DATA.find((u) => u.code === 'LD3')!;
    const cross = uldPacker.packCrossSection(ld3, 48, 60, true);

    expect(cross.layersUsed).toBe(2);
    expect(cross.bottomLayerCount).toBe(3);
    expect(cross.upperLayerCount).toBe(3);
    expect(cross.totalStackHeightCm).toBe(120);
  });
});

describe('ReferenceService Glossary', () => {
  it('returns logistics glossary terms and filters accurately by category', () => {
    const repo = new ReferenceService();
    const allTerms = repo.getGlossaryTerms();
    const airTerms = repo.getGlossaryTerms('air');

    expect(allTerms.length).toBeGreaterThanOrEqual(20);
    expect(airTerms.length).toBeGreaterThan(0);
    expect(airTerms.every((t) => t.category === 'air')).toBe(true);
  });
});

describe('SeaFclStrategy, LithiumDgService & CargoInsuranceService', () => {
  it('calculates FCL total with VAT and LCL break-even CBM', () => {
    const res = freightService.calculateSeaFcl({
      containerCode: "20'DC",
      containerCount: 1,
      oceanFreightPerContUsd: 400,
      carrierSurchargesPerContUsd: 100,
      localCurrency: 'VND',
      thcPerCont: 3500000,
      sealFeePerCont: 250000,
      blDocFee: 1100000,
      truckingVnd: 2500000,
      customsFeeVnd: 1500000,
      exchangeRateVnd: 25000,
      freightVatRate: 0,
      localVatRate: 8,
      lclCompareRatePerWmUsd: 35,
      lclCompareLocalPerWmVnd: 1000000,
    });

    // Freight = $500 = 12,500,000 VND; Port Local = 4,850,000 VND; Port-to-port = 17,350,000
    // LCL per WM = 875,000 + 1,000,000 = 1,875,000 -> break-even ~ 9.3 CBM
    expect(res.freightAndSurchargesVnd).toBe(12500000);
    expect(res.localPortChargesVnd).toBe(4850000);
    expect(res.localVatVnd).toBe(708000);
    expect(res.breakEvenCbm).toBeCloseTo(9.3, 1);
  });

  it('flags UN3480 standalone Li-ion battery as Cargo Aircraft Only', () => {
    const res = lithiumChecker.evaluate({
      mode: 'air',
      unCode: 'UN3480',
      wattHoursPerBattery: 50,
      wattHoursPerCell: 10,
      netBatteryWeightPerPkgKg: 4,
    });

    expect(res.airPassengerAllowed).toBe(false);
    expect(res.airCargoOnly).toBe(true);
    expect(res.requiresDgd).toBe(true);
    expect(res.section).toBe('Section IB');
  });

  it('computes 110% CIF insured value and Montreal air liability gap', () => {
    const res = insuranceService.calculate({
      mode: 'air',
      invoiceValueUsd: 48000,
      freightAndOtherUsd: 2000,
      upliftPct: 110,
      clause: 'ICC-A',
      premiumRatePct: 0.2,
      minimumPremiumUsd: 25,
      exchangeRateVnd: 25000,
      grossWeightKg: 100,
      packageCount: 5,
    });

    expect(res.cifBaseUsd).toBe(50000);
    expect(res.insuredValueUsd).toBe(55000);
    expect(res.premiumUsd).toBe(110);
    expect(res.carrierLiabilityLimitSdr).toBe(2200);
    expect(res.protectionGapUsd).toBeGreaterThan(50000);
  });
});
