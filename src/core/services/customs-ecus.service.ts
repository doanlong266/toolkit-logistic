import type {
  CustomsCalculationResult,
  CustomsHeaderInput,
  CustomsLineItem,
  CustomsLineTaxResult,
  CustomsValidationIssue,
  ICustomsCalculator,
} from '../contracts/customs.contract';

const INCOTERMS_NEED_FREIGHT_ADD_ON_IMPORT = new Set(['EXW', 'FCA', 'FAS', 'FOB']);
const INCOTERMS_ALREADY_INCLUDE_CIF = new Set(['CIF', 'CIP', 'DAP', 'DPU', 'DDP']);

/**
 * ECUS5 / VNACCS customs valuation, tax calculation, validation, and CSV export service.
 */
export class CustomsEcusService implements ICustomsCalculator {
  calculate(header: CustomsHeaderInput, items: CustomsLineItem[]): CustomsCalculationResult {
    const exchangeRate = Math.max(1, Number(header.customsExchangeRateVnd) || 1);
    const totalInvoiceForeign = items.reduce(
      (sum, item) => sum + Math.max(0, item.quantity) * Math.max(0, item.unitPriceInvoice),
      0,
    );

    const isImport = header.direction === 'import';
    const freightAdj = isImport ? Math.max(0, header.freightInvoiceCurrency || 0) : 0;
    const insuranceAdj = isImport ? Math.max(0, header.insuranceInvoiceCurrency || 0) : 0;
    const otherAdj = isImport ? header.otherAdjustmentInvoiceCurrency || 0 : 0;
    const totalAdjustmentForeign = freightAdj + insuranceAdj + otherAdj;

    let totalCustomsValueForeign = 0;
    let totalCustomsValueVnd = 0;
    let totalImportExportTaxVnd = 0;
    let totalSpecialConsumptionTaxVnd = 0;
    let totalEnvTaxVnd = 0;
    let totalVatVnd = 0;

    const lineResults: CustomsLineTaxResult[] = items.map((item) => {
      const qty = Math.max(0, item.quantity || 0);
      const unitPrice = Math.max(0, item.unitPriceInvoice || 0);
      const invoiceValueForeign = qty * unitPrice;

      // Allocate freight/insurance adjustment proportionally by invoice value
      const shareRatio =
        totalInvoiceForeign > 0
          ? invoiceValueForeign / totalInvoiceForeign
          : items.length > 0
            ? 1 / items.length
            : 0;
      const customsValueForeign = Math.max(
        0,
        invoiceValueForeign + totalAdjustmentForeign * shareRatio,
      );
      const customsValueVnd = Math.round(customsValueForeign * exchangeRate);

      const ieTaxVnd = Math.round(
        (customsValueVnd * Math.max(0, item.importExportTaxRate || 0)) / 100,
      );
      const ttdbBase = customsValueVnd + ieTaxVnd;
      const ttdbVnd = Math.round(
        (ttdbBase * Math.max(0, item.specialConsumptionTaxRate || 0)) / 100,
      );
      const envTaxVnd = Math.round(qty * Math.max(0, item.envTaxPerUnitVnd || 0));
      const vatBase = customsValueVnd + ieTaxVnd + ttdbVnd + envTaxVnd;
      const vatVnd = Math.round((vatBase * Math.max(0, item.vatRate || 0)) / 100);
      const totalLineTaxVnd = ieTaxVnd + ttdbVnd + envTaxVnd + vatVnd;

      totalCustomsValueForeign += customsValueForeign;
      totalCustomsValueVnd += customsValueVnd;
      totalImportExportTaxVnd += ieTaxVnd;
      totalSpecialConsumptionTaxVnd += ttdbVnd;
      totalEnvTaxVnd += envTaxVnd;
      totalVatVnd += vatVnd;

      return {
        id: item.id,
        description: item.description,
        hsCode: item.hsCode,
        invoiceValueForeign,
        customsValueForeign,
        customsValueVnd,
        importExportTaxVnd: ieTaxVnd,
        specialConsumptionTaxVnd: ttdbVnd,
        envTaxVnd,
        vatVnd,
        totalLineTaxVnd,
      };
    });

    const grandTotalTaxVnd =
      totalImportExportTaxVnd + totalSpecialConsumptionTaxVnd + totalEnvTaxVnd + totalVatVnd;

    const issues = this.validateBeforeTransmit(header, items);

    return {
      totalInvoiceForeign,
      totalCustomsValueForeign,
      totalCustomsValueVnd,
      totalImportExportTaxVnd,
      totalSpecialConsumptionTaxVnd,
      totalEnvTaxVnd,
      totalVatVnd,
      grandTotalTaxVnd,
      lineResults,
      issues,
    };
  }

  buildEcusCsv(header: CustomsHeaderInput, items: CustomsLineItem[]): string {
    const calc = this.calculate(header, items);
    const headers = [
      'STT',
      'Ma_HS',
      'Mo_ta_hang_hoa',
      'Xuat_xu',
      'So_luong',
      'Don_vi_tinh',
      'Don_gia_HD',
      'Tri_gia_HD',
      'Tri_gia_tinh_thue_VND',
      'Thue_suat_XNK_%',
      'Thue_XNK_VND',
      'Thue_TTDB_%',
      'Thue_TTDB_VND',
      'Thue_BVMT_VND',
      'VAT_%',
      'Thue_VAT_VND',
      'Tong_thue_VND',
      'Ma_loai_hinh',
      'Ma_chi_cuc',
      'Ma_kho_luu',
      'So_van_don',
    ];

    const escapeCsv = (val: string | number) => {
      const str = String(val ?? '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = items.map((item, idx) => {
      const res = calc.lineResults[idx];
      return [
        idx + 1,
        item.hsCode,
        item.description,
        item.originCountry,
        item.quantity,
        item.unit,
        item.unitPriceInvoice,
        res.invoiceValueForeign.toFixed(2),
        res.customsValueVnd,
        item.importExportTaxRate,
        res.importExportTaxVnd,
        item.specialConsumptionTaxRate,
        res.specialConsumptionTaxVnd,
        res.envTaxVnd,
        item.vatRate,
        res.vatVnd,
        res.totalLineTaxVnd,
        header.procedureCode,
        header.officeCode,
        header.warehouseCode,
        header.blOrAwbNo,
      ]
        .map(escapeCsv)
        .join(',');
    });

    // UTF-8 BOM for clean Vietnamese display in Excel / ECUS5 import prep
    return `\uFEFF${headers.join(',')}\n${rows.join('\n')}`;
  }

  private validateBeforeTransmit(
    header: CustomsHeaderInput,
    items: CustomsLineItem[],
  ): CustomsValidationIssue[] {
    const issues: CustomsValidationIssue[] = [];

    if (!header.blOrAwbNo.trim()) {
      issues.push({
        id: 'missing-bl',
        severity: 'error',
        message: 'Chưa nhập Số Vận Đơn (B/L hoặc MAWB/HAWB) — bắt buộc khi khai trên ECUS5.',
      });
    }

    if (!header.warehouseCode.trim()) {
      issues.push({
        id: 'missing-wh',
        severity: 'error',
        message: 'Chưa chọn Mã địa điểm lưu kho hàng chờ thông quan dự kiến (VD: 02CIS01, 02IKC01).',
      });
    }

    if (
      header.direction === 'import' &&
      INCOTERMS_NEED_FREIGHT_ADD_ON_IMPORT.has(header.incotermCode) &&
      header.freightInvoiceCurrency <= 0
    ) {
      issues.push({
        id: 'missing-freight-fob',
        severity: 'warning',
        message: `Tờ khai nhập khẩu điều kiện ${header.incotermCode} cần cộng thêm Phí vận chuyển quốc tế (Freight) vào trị giá tính thuế trên ECUS5.`,
      });
    }

    if (
      header.direction === 'import' &&
      INCOTERMS_ALREADY_INCLUDE_CIF.has(header.incotermCode) &&
      (header.freightInvoiceCurrency > 0 || header.insuranceInvoiceCurrency > 0)
    ) {
      issues.push({
        id: 'double-cif-adj',
        severity: 'warning',
        message: `Điều kiện ${header.incotermCode} đã bao gồm cước/bảo hiểm tới cửa khẩu nhập; kiểm tra kỹ tránh cộng trùng phí vận tải vào trị giá tính thuế.`,
      });
    }

    items.forEach((item, index) => {
      const cleanHs = item.hsCode.replace(/\D/g, '');
      if (cleanHs.length !== 8) {
        issues.push({
          id: `hs-${item.id}`,
          severity: 'error',
          message: `Dòng #${index + 1} (${item.description || 'Chưa đặt tên'}): Mã HS "${item.hsCode}" phải đủ 8 chữ số theo Biểu thuế VNACCS.`,
        });
      }
      if (!item.originCountry.trim() || item.originCountry.trim().length !== 2) {
        issues.push({
          id: `origin-${item.id}`,
          severity: 'warning',
          message: `Dòng #${index + 1}: Mã nước xuất xứ nên nhập chuẩn ISO 2 ký tự (VD: CN, KR, JP, US, VN).`,
        });
      }
    });

    return issues;
  }
}
