import { Alert } from 'antd';
import { useMemo, useState } from 'react';
import { useGsapSectionReveal } from '../../core/animations/use-gsap-entrance';
import type { CustomsHeaderInput, CustomsLineItem } from '../../core/contracts/customs.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';
import { EcusHelperHeaderForm } from './ecus-helper__header-form';
import { EcusHelperItemsTable } from './ecus-helper__items-table';
import { EcusHelperTaxSummary } from './ecus-helper__tax-summary';
import './ecus-helper.css';

const formatVnd = (v: number) => `${Math.round(v).toLocaleString('en-US')} ₫`;

const INITIAL_HEADER: CustomsHeaderInput = {
  direction: 'import',
  procedureCode: 'A11',
  officeCode: '02CI',
  warehouseCode: '02CIS01',
  transportMethodCode: '2',
  blOrAwbNo: 'COSU6391827361',
  incotermCode: 'FOB',
  invoiceCurrency: 'USD',
  customsExchangeRateVnd: 25400,
  freightInvoiceCurrency: 450,
  insuranceInvoiceCurrency: 0,
  otherAdjustmentInvoiceCurrency: 0,
};

const INITIAL_ITEMS: CustomsLineItem[] = [
  {
    id: 'ecus-init-1',
    description: 'Máy bơm nước ly tâm công nghiệp công suất 5kW, mới 100%',
    hsCode: '84137099',
    originCountry: 'CN',
    quantity: 10,
    unit: 'PCE',
    unitPriceInvoice: 850,
    importExportTaxRate: 5,
    specialConsumptionTaxRate: 0,
    envTaxPerUnitVnd: 0,
    vatRate: 8,
  },
  {
    id: 'ecus-init-2',
    description: 'Van bi điều khiển bằng thép không gỉ DN50, mới 100%',
    hsCode: '84818099',
    originCountry: 'KR',
    quantity: 40,
    unit: 'PCE',
    unitPriceInvoice: 45,
    importExportTaxRate: 0,
    specialConsumptionTaxRate: 0,
    envTaxPerUnitVnd: 0,
    vatRate: 8,
  },
];

export function EcusHelper() {
  const { customsCalculator } = useToolkitServices();
  const [header, setHeader] = useState<CustomsHeaderInput>(INITIAL_HEADER);
  const [items, setItems] = useState<CustomsLineItem[]>(INITIAL_ITEMS);
  const sectionRef = useGsapSectionReveal(`ecus-${header.direction}`);

  const result = useMemo(
    () => customsCalculator.calculate(header, items),
    [customsCalculator, header, items],
  );

  return (
    <div ref={sectionRef} className="ecus-helper">
      <Alert
        type="info"
        showIcon
        message="Công cụ Chuẩn bị, Tính Thuế & Kiểm Lỗi Tờ Khai ECUS5 / VNACCS: Hỗ trợ tính trị giá tính thuế theo Incoterm, tra mã loại hình QĐ 1357, mã chi cục/kho hải quan, kiểm lỗi trước truyền IDA/EDA và xuất CSV để nhập liệu vào phần mềm ECUS5 (việc ký số USB Token & truyền chính thức vẫn thực hiện trên ECUS5 desktop)."
      />

      <div className="ecus-helper__kpi-grid">
        <div className="ecus-helper__kpi-card" data-gsap-stagger>
          <div className="ecus-helper__kpi-label">Tổng Trị Giá Hóa Đơn</div>
          <div className="ecus-helper__kpi-value">
            {result.totalInvoiceForeign.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}{' '}
            {header.invoiceCurrency}
          </div>
          <div className="ecus-helper__kpi-sub">
            {items.length} dòng hàng • {header.incotermCode}
          </div>
        </div>

        <div className="ecus-helper__kpi-card" data-gsap-stagger>
          <div className="ecus-helper__kpi-label">Trị Giá Tính Thuế (VND)</div>
          <div className="ecus-helper__kpi-value">{formatVnd(result.totalCustomsValueVnd)}</div>
          <div className="ecus-helper__kpi-sub">
            {result.totalCustomsValueForeign.toFixed(2)} {header.invoiceCurrency} ×{' '}
            {header.customsExchangeRateVnd.toLocaleString('en-US')}
          </div>
        </div>

        <div className="ecus-helper__kpi-card" data-gsap-stagger>
          <div className="ecus-helper__kpi-label">
            Thuế {header.direction === 'import' ? 'Nhập Khẩu' : 'Xuất Khẩu'} + TTĐB
          </div>
          <div className="ecus-helper__kpi-value">
            {formatVnd(result.totalImportExportTaxVnd + result.totalSpecialConsumptionTaxVnd)}
          </div>
          <div className="ecus-helper__kpi-sub">VAT XNK: {formatVnd(result.totalVatVnd)}</div>
        </div>

        <div className="ecus-helper__kpi-card ecus-helper__kpi-card--tax" data-gsap-stagger>
          <div className="ecus-helper__kpi-label">Tổng Thuế Phải Nộp NSNN</div>
          <div className="ecus-helper__kpi-value" style={{ color: '#dc2626' }}>
            {formatVnd(result.grandTotalTaxVnd)}
          </div>
          <div className="ecus-helper__kpi-sub">
            Chi cục {header.officeCode} • Kho {header.warehouseCode || '—'}
          </div>
        </div>
      </div>

      <EcusHelperHeaderForm header={header} onChange={setHeader} />

      <EcusHelperItemsTable
        items={items}
        lineResults={result.lineResults}
        invoiceCurrency={header.invoiceCurrency}
        direction={header.direction}
        onChange={setItems}
      />

      <EcusHelperTaxSummary header={header} items={items} result={result} />
    </div>
  );
}
