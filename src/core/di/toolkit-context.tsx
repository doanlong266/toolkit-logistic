import { createContext, useContext } from 'react';
import type { IContainerPlanner } from '../contracts/container.contract';
import type { IDemurrageCalculator } from '../contracts/demurrage.contract';
import type { IUnitConverter } from '../contracts/freight.contract';
import type { IReferenceRepository } from '../contracts/reference.contract';
import { ContainerPlannerService } from '../services/container-planner.service';
import { DemurrageService } from '../services/demurrage.service';
import { FreightCalculatorService } from '../services/freight-calculator.service';
import { ReferenceService } from '../services/reference.service';
import { UnitConverterService } from '../services/unit-converter.service';
import { AirFreightStrategy } from '../strategies/air-freight.strategy';
import { SeaLclStrategy } from '../strategies/sea-lcl.strategy';

export interface ToolkitServices {
  unitConverter: IUnitConverter;
  freightCalculator: FreightCalculatorService;
  containerPlanner: IContainerPlanner;
  demurrageCalculator: IDemurrageCalculator;
  referenceRepo: IReferenceRepository;
}

/**
 * Composition root wiring SOLID abstractions and strategies together.
 */
export function createToolkitServices(): ToolkitServices {
  const unitConverter = new UnitConverterService();
  const airStrategy = new AirFreightStrategy(unitConverter);
  const seaStrategy = new SeaLclStrategy(unitConverter);

  return {
    unitConverter,
    freightCalculator: new FreightCalculatorService(airStrategy, seaStrategy),
    containerPlanner: new ContainerPlannerService(unitConverter),
    demurrageCalculator: new DemurrageService(),
    referenceRepo: new ReferenceService(),
  };
}

const defaultServices = createToolkitServices();

export const ToolkitContext = createContext<ToolkitServices>(defaultServices);

export function useToolkitServices(): ToolkitServices {
  return useContext(ToolkitContext);
}
