import type { VatRate } from '../services/currency-tax.service';

export type CustomsDirection = 'import' | 'export';

export interface CustomsProcedureCode {
  code: string;
  direction: CustomsDirection;
  name: string;
  notes: string;
}

export interface CustomsOfficeCode {
  code: string;
  name: string;
  region: 'Miền Nam' | 'Miền Bắc' | 'Miền Trung';
  mode: 'sea' | 'air' | 'express' | 'inland';
}

export interface CustomsWarehouseCode {
  code: string;
  officeCode: string;
  name: string;
}

export interface CustomsLineItem {
  id: string;
  description: string;
  hsCode: string;
  originCountry: string;
  quantity: number;
  unit: string;
  unitPriceInvoice: number;
  importExportTaxRate: number;
  specialConsumptionTaxRate: number;
  envTaxPerUnitVnd: number;
  vatRate: VatRate;
}

export interface CustomsHeaderInput {
  direction: CustomsDirection;
  procedureCode: string;
  officeCode: string;
  warehouseCode: string;
  transportMethodCode: string;
  blOrAwbNo: string;
  incotermCode: string;
  invoiceCurrency: 'USD' | 'EUR' | 'CNY' | 'JPY' | 'VND';
  customsExchangeRateVnd: number;
  freightInvoiceCurrency: number;
  insuranceInvoiceCurrency: number;
  otherAdjustmentInvoiceCurrency: number;
}

export interface CustomsLineTaxResult {
  id: string;
  description: string;
  hsCode: string;
  invoiceValueForeign: number;
  customsValueForeign: number;
  customsValueVnd: number;
  importExportTaxVnd: number;
  specialConsumptionTaxVnd: number;
  envTaxVnd: number;
  vatVnd: number;
  totalLineTaxVnd: number;
}

export interface CustomsValidationIssue {
  id: string;
  severity: 'error' | 'warning';
  message: string;
}

export interface CustomsCalculationResult {
  totalInvoiceForeign: number;
  totalCustomsValueForeign: number;
  totalCustomsValueVnd: number;
  totalImportExportTaxVnd: number;
  totalSpecialConsumptionTaxVnd: number;
  totalEnvTaxVnd: number;
  totalVatVnd: number;
  grandTotalTaxVnd: number;
  lineResults: CustomsLineTaxResult[];
  issues: CustomsValidationIssue[];
}

export interface ICustomsCalculator {
  calculate(header: CustomsHeaderInput, items: CustomsLineItem[]): CustomsCalculationResult;
  buildEcusCsv(header: CustomsHeaderInput, items: CustomsLineItem[]): string;
}
