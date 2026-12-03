import type {
  IFreightCalculationStrategy,
  SeaFclCalculationInput,
  SeaFclCalculationResult,
} from '../contracts/freight.contract';
import { CurrencyTaxService } from '../services/currency-tax.service';

const DEFAULT_EXCHANGE_RATE_VND = 25450;

/**
 * Sea FCL freight pricing, Vietnam local/inland charges, VAT, and LCL break-even strategy.
 */
export class SeaFclStrategy
  implements IFreightCalculationStrategy<SeaFclCalculationInput, SeaFclCalculationResult>
{
  readonly mode = 'sea' as const;
  private readonly currencyTax: CurrencyTaxService;

  constructor(currencyTax = new CurrencyTaxService()) {
    this.currencyTax = currencyTax;
  }

  calculate(input: SeaFclCalculationInput): SeaFclCalculationResult {
    const count = Math.max(1, Math.floor(input.containerCount || 1));
    const exchangeRateVnd = Math.max(1, input.exchangeRateVnd || DEFAULT_EXCHANGE_RATE_VND);

    const freightPerCont = Math.max(0, input.oceanFreightPerContUsd || 0);
    const surchargesPerCont = Math.max(0, input.carrierSurchargesPerContUsd || 0);
    const freightAndSurchargesUsd = (freightPerCont + surchargesPerCont) * count;
    const freightAndSurchargesVnd = this.currencyTax.toVnd(
      freightAndSurchargesUsd,
      'USD',
      exchangeRateVnd,
    );

    const thcTotal = Math.max(0, input.thcPerCont || 0) * count;
    const sealTotal = Math.max(0, input.sealFeePerCont || 0) * count;
    const blDoc = Math.max(0, input.blDocFee || 0);
    const localPortRaw = thcTotal + sealTotal + blDoc;
    const localPortChargesVnd = this.currencyTax.toVnd(
      localPortRaw,
      input.localCurrency,
      exchangeRateVnd,
    );

    const truckingAndCustomsVnd = Math.round(
      Math.max(0, input.truckingVnd || 0) + Math.max(0, input.customsFeeVnd || 0),
    );
    const localAndInlandVnd = localPortChargesVnd + truckingAndCustomsVnd;

    const freightVat = this.currencyTax.calculateVat(
      freightAndSurchargesVnd,
      input.freightVatRate,
    );
    const localVat = this.currencyTax.calculateVat(localAndInlandVnd, input.localVatRate);

    const totalBeforeVatVnd = freightVat.netVnd + localVat.netVnd;
    const totalVatVnd = freightVat.vatAmountVnd + localVat.vatAmountVnd;
    const estimatedTotalVnd = totalBeforeVatVnd + totalVatVnd;
    const estimatedTotalUsd = totalBeforeVatVnd / exchangeRateVnd;

    // Break-even CBM: FCL Port-to-Port (Freight + Port Local) vs LCL per-W/M variable cost
    let breakEvenCbm: number | null = null;
    const lclRateVnd =
      this.currencyTax.toVnd(input.lclCompareRatePerWmUsd ?? 0, 'USD', exchangeRateVnd) +
      Math.max(0, input.lclCompareLocalPerWmVnd ?? 0);
    const fclPortToPortVnd = freightAndSurchargesVnd + localPortChargesVnd;
    if (lclRateVnd > 0 && fclPortToPortVnd > 0) {
      breakEvenCbm = Number((fclPortToPortVnd / lclRateVnd).toFixed(1));
    }

    return {
      containerCode: input.containerCode,
      containerCount: count,
      freightAndSurchargesUsd,
      freightAndSurchargesVnd,
      freightVatVnd: freightVat.vatAmountVnd,
      localPortChargesVnd,
      truckingAndCustomsVnd,
      localAndInlandVnd,
      localVatVnd: localVat.vatAmountVnd,
      totalBeforeVatVnd,
      totalVatVnd,
      estimatedTotalVnd,
      estimatedTotalUsd,
      breakEvenCbm,
    };
  }
}
