export type CurrencyCode = 'USD' | 'VND';
export type VatRate = 0 | 8 | 10;

export interface VatBreakdown {
  netVnd: number;
  vatRate: VatRate;
  vatAmountVnd: number;
  grossVnd: number;
}

export interface ICurrencyTaxCalculator {
  toVnd(amount: number, currency: CurrencyCode, exchangeRateVnd: number): number;
  calculateVat(netVnd: number, vatRate: VatRate): VatBreakdown;
}

/**
 * Pure currency conversion and Vietnamese VAT calculation helper.
 */
export class CurrencyTaxService implements ICurrencyTaxCalculator {
  toVnd(amount: number, currency: CurrencyCode, exchangeRateVnd: number): number {
    const safeAmount = Math.max(0, Number.isFinite(amount) ? amount : 0);
    if (currency === 'VND') {
      return Math.round(safeAmount);
    }
    const safeRate = Math.max(0, Number.isFinite(exchangeRateVnd) ? exchangeRateVnd : 0);
    return Math.round(safeAmount * safeRate);
  }

  calculateVat(netVnd: number, vatRate: VatRate): VatBreakdown {
    const safeNet = Math.max(0, Number.isFinite(netVnd) ? netVnd : 0);
    const vatAmountVnd = Math.round((safeNet * vatRate) / 100);
    return {
      netVnd: Math.round(safeNet),
      vatRate,
      vatAmountVnd,
      grossVnd: Math.round(safeNet + vatAmountVnd),
    };
  }
}
