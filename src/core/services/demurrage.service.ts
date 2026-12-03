import dayjs from 'dayjs';
import type {
  DemurrageInput,
  DemurrageResult,
  DemurrageTierBreakdown,
  IDemurrageCalculator,
} from '../contracts/demurrage.contract';
import { CurrencyTaxService } from './currency-tax.service';

const DEFAULT_EXCHANGE_RATE_VND = 25450;

/**
 * Progressive tiered DEM/DET & Air Terminal Storage fee calculator with VND & VAT.
 */
export class DemurrageService implements IDemurrageCalculator {
  private readonly currencyTax: CurrencyTaxService;

  constructor(currencyTax = new CurrencyTaxService()) {
    this.currencyTax = currencyTax;
  }

  calculate(input: DemurrageInput): DemurrageResult {
    const start = dayjs(input.startDate).startOf('day');
    const end = dayjs(input.endDate).startOf('day');
    const exchangeRateVnd = Math.max(1, input.exchangeRateVnd ?? DEFAULT_EXCHANGE_RATE_VND);
    const vatRate = input.vatRate ?? 0;

    if (!start.isValid() || !end.isValid() || end.isBefore(start)) {
      return {
        totalCalendarDays: 0,
        effectiveFreeDays: Math.max(0, input.freeDays || 0),
        chargeableDays: 0,
        totalAmount: 0,
        currency: input.currency,
        exchangeRateVnd,
        vatRate,
        subtotalBeforeVatVnd: 0,
        vatAmountVnd: 0,
        totalAfterVatVnd: 0,
        breakdowns: [],
      };
    }

    // Inclusive day count: discharge/ATA day = Day 1
    const totalCalendarDays = end.diff(start, 'day') + 1;
    const baseFreeDays = Math.max(0, Math.floor(input.freeDays || 0));

    let effectiveFreeDays = baseFreeDays;
    if (input.excludeWeekendsInFreeTime && baseFreeDays > 0) {
      effectiveFreeDays = this.countCalendarDaysForWorkingFreeTime(start, baseFreeDays);
    }

    const chargeableDays = Math.max(0, totalCalendarDays - effectiveFreeDays);
    const multiplier =
      input.mode === 'air'
        ? Math.max(0, input.chargeableWeightKg || 0)
        : Math.max(1, Math.floor(input.quantity || 1));

    const sortedTiers = [...input.tiers].sort((a, b) => a.fromDay - b.fromDay);
    const breakdowns: DemurrageTierBreakdown[] = [];
    let totalAmount = 0;

    if (chargeableDays > 0) {
      for (const tier of sortedTiers) {
        const tierStart = Math.max(1, tier.fromDay);
        const tierEnd = tier.toDay !== null ? Math.max(tierStart, tier.toDay) : chargeableDays;
        if (chargeableDays < tierStart) {
          continue;
        }
        const overlapEnd = Math.min(chargeableDays, tierEnd);
        const daysInTier = Math.max(0, overlapEnd - tierStart + 1);
        if (daysInTier <= 0) {
          continue;
        }

        const subtotal = daysInTier * Math.max(0, tier.ratePerDay) * multiplier;
        totalAmount += subtotal;

        breakdowns.push({
          tierId: tier.id,
          dayRangeLabel:
            tier.toDay === null ? `Ngày ${tierStart}+` : `Ngày ${tierStart} - ${tierEnd}`,
          daysCharged: daysInTier,
          ratePerDay: tier.ratePerDay,
          subtotal,
        });
      }
    }

    const subtotalBeforeVatVnd = this.currencyTax.toVnd(
      totalAmount,
      input.currency,
      exchangeRateVnd,
    );
    const vat = this.currencyTax.calculateVat(subtotalBeforeVatVnd, vatRate);

    return {
      totalCalendarDays,
      effectiveFreeDays,
      chargeableDays,
      totalAmount,
      currency: input.currency,
      exchangeRateVnd,
      vatRate,
      subtotalBeforeVatVnd: vat.netVnd,
      vatAmountVnd: vat.vatAmountVnd,
      totalAfterVatVnd: vat.grossVnd,
      breakdowns,
    };
  }

  private countCalendarDaysForWorkingFreeTime(start: dayjs.Dayjs, workingDays: number): number {
    let countedWorking = 0;
    let calendarOffset = 0;
    while (countedWorking < workingDays && calendarOffset < 365) {
      const current = start.add(calendarOffset, 'day');
      const dayOfWeek = current.day(); // 0 = Sun, 6 = Sat
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        countedWorking += 1;
      }
      calendarOffset += 1;
    }
    return calendarOffset;
  }
}
