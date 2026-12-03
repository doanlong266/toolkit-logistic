import { createContext, useContext } from 'react';
import type { IContainerPlanner, IFloorPacker, IUldPacker } from '../contracts/container.contract';
import type { ICustomsCalculator } from '../contracts/customs.contract';
import type { IDemurrageCalculator } from '../contracts/demurrage.contract';
import type { IUnitConverter } from '../contracts/freight.contract';
import type {
  ICargoInsuranceCalculator,
  ILithiumDgChecker,
} from '../contracts/operations.contract';
import type { IReferenceRepository } from '../contracts/reference.contract';
import { CargoInsuranceService } from '../services/cargo-insurance.service';
import { ContainerFloorPackerService } from '../services/container-floor-packer.service';
import { ContainerPlannerService } from '../services/container-planner.service';
import { CurrencyTaxService, type ICurrencyTaxCalculator } from '../services/currency-tax.service';
import { CustomsEcusService } from '../services/customs-ecus.service';
import { DemurrageService } from '../services/demurrage.service';
import { FreightCalculatorService } from '../services/freight-calculator.service';
import { LithiumDgService } from '../services/lithium-dg.service';
import { ReferenceService } from '../services/reference.service';
import { UldPackerService } from '../services/uld-packer.service';
import { UnitConverterService } from '../services/unit-converter.service';
import { AirFreightStrategy } from '../strategies/air-freight.strategy';
import { SeaFclStrategy } from '../strategies/sea-fcl.strategy';
import { SeaLclStrategy } from '../strategies/sea-lcl.strategy';

export interface ToolkitServices {
  unitConverter: IUnitConverter;
  currencyTax: ICurrencyTaxCalculator;
  freightCalculator: FreightCalculatorService;
  containerPlanner: IContainerPlanner;
  floorPacker: IFloorPacker;
  uldPacker: IUldPacker;
  demurrageCalculator: IDemurrageCalculator;
  customsCalculator: ICustomsCalculator;
  lithiumDgChecker: ILithiumDgChecker;
  insuranceCalculator: ICargoInsuranceCalculator;
  referenceRepo: IReferenceRepository;
}

/**
 * Composition root wiring SOLID abstractions and strategies together.
 */
export function createToolkitServices(): ToolkitServices {
  const unitConverter = new UnitConverterService();
  const currencyTax = new CurrencyTaxService();
  const airStrategy = new AirFreightStrategy(unitConverter, currencyTax);
  const seaStrategy = new SeaLclStrategy(unitConverter, currencyTax);
  const seaFclStrategy = new SeaFclStrategy(currencyTax);

  return {
    unitConverter,
    currencyTax,
    freightCalculator: new FreightCalculatorService(airStrategy, seaStrategy, seaFclStrategy),
    containerPlanner: new ContainerPlannerService(unitConverter),
    floorPacker: new ContainerFloorPackerService(),
    uldPacker: new UldPackerService(),
    demurrageCalculator: new DemurrageService(currencyTax),
    customsCalculator: new CustomsEcusService(),
    lithiumDgChecker: new LithiumDgService(),
    insuranceCalculator: new CargoInsuranceService(),
    referenceRepo: new ReferenceService(),
  };
}

const defaultServices = createToolkitServices();

export const ToolkitContext = createContext<ToolkitServices>(defaultServices);

export function useToolkitServices(): ToolkitServices {
  return useContext(ToolkitContext);
}
