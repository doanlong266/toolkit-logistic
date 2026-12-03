import type {
  AirCalculationInput,
  AirCalculationResult,
  IFreightCalculationStrategy,
  SeaFclCalculationInput,
  SeaFclCalculationResult,
  SeaLclCalculationInput,
  SeaLclCalculationResult,
} from '../contracts/freight.contract';
import { SeaFclStrategy } from '../strategies/sea-fcl.strategy';

/**
 * Freight calculation orchestrator (Open/Closed & Dependency Inversion).
 * Delegates mode-specific calculations to injected strategies.
 */
export class FreightCalculatorService {
  private readonly airStrategy: IFreightCalculationStrategy<
    AirCalculationInput,
    AirCalculationResult
  >;
  private readonly seaStrategy: IFreightCalculationStrategy<
    SeaLclCalculationInput,
    SeaLclCalculationResult
  >;
  private readonly seaFclStrategy: IFreightCalculationStrategy<
    SeaFclCalculationInput,
    SeaFclCalculationResult
  >;

  constructor(
    airStrategy: IFreightCalculationStrategy<AirCalculationInput, AirCalculationResult>,
    seaStrategy: IFreightCalculationStrategy<SeaLclCalculationInput, SeaLclCalculationResult>,
    seaFclStrategy: IFreightCalculationStrategy<
      SeaFclCalculationInput,
      SeaFclCalculationResult
    > = new SeaFclStrategy(),
  ) {
    this.airStrategy = airStrategy;
    this.seaStrategy = seaStrategy;
    this.seaFclStrategy = seaFclStrategy;
  }

  calculateAir(input: AirCalculationInput): AirCalculationResult {
    return this.airStrategy.calculate(input);
  }

  calculateSeaLcl(input: SeaLclCalculationInput): SeaLclCalculationResult {
    return this.seaStrategy.calculate(input);
  }

  calculateSeaFcl(input: SeaFclCalculationInput): SeaFclCalculationResult {
    return this.seaFclStrategy.calculate(input);
  }
}
