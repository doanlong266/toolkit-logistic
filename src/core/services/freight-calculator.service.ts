import type {
  AirCalculationInput,
  AirCalculationResult,
  IFreightCalculationStrategy,
  SeaLclCalculationInput,
  SeaLclCalculationResult,
} from '../contracts/freight.contract';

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

  constructor(
    airStrategy: IFreightCalculationStrategy<AirCalculationInput, AirCalculationResult>,
    seaStrategy: IFreightCalculationStrategy<SeaLclCalculationInput, SeaLclCalculationResult>,
  ) {
    this.airStrategy = airStrategy;
    this.seaStrategy = seaStrategy;
  }

  calculateAir(input: AirCalculationInput): AirCalculationResult {
    return this.airStrategy.calculate(input);
  }

  calculateSeaLcl(input: SeaLclCalculationInput): SeaLclCalculationResult {
    return this.seaStrategy.calculate(input);
  }
}
