import type { TransportMode } from './freight.contract';

export type DemurrageChargeType = 'demurrage' | 'detention' | 'combined' | 'air-storage';

export interface DemurrageTier {
  id: string;
  fromDay: number;
  toDay: number | null;
  ratePerDay: number;
}

export interface DemurrageInput {
  mode: TransportMode;
  chargeType: DemurrageChargeType;
  startDate: string;
  endDate: string;
  freeDays: number;
  excludeWeekendsInFreeTime: boolean;
  quantity: number;
  chargeableWeightKg?: number;
  currency: 'USD' | 'VND';
  tiers: DemurrageTier[];
}

export interface DemurrageTierBreakdown {
  tierId: string;
  dayRangeLabel: string;
  daysCharged: number;
  ratePerDay: number;
  subtotal: number;
}

export interface DemurrageResult {
  totalCalendarDays: number;
  effectiveFreeDays: number;
  chargeableDays: number;
  totalAmount: number;
  currency: 'USD' | 'VND';
  breakdowns: DemurrageTierBreakdown[];
}

export interface IDemurrageCalculator {
  calculate(input: DemurrageInput): DemurrageResult;
}
