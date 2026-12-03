import { Card, Col, InputNumber, Row, Select, Typography } from 'antd';
import type { VatRate } from '../../core/services/currency-tax.service';

export interface FreightCalculatorCurrencyVatBarProps {
  exchangeRateVnd: number;
  onExchangeRateChange: (rate: number) => void;
  freightVatRate: VatRate;
  onFreightVatChange: (vat: VatRate) => void;
  localVatRate: VatRate;
  onLocalVatChange: (vat: VatRate) => void;
}

const VAT_OPTIONS: Array<{ value: VatRate; label: string }> = [
  { value: 0, label: '0% (Quốc tế / Miễn VAT)' },
  { value: 8, label: '8% (Giảm thuế GTGT)' },
  { value: 10, label: '10% (Tiêu chuẩn)' },
];

export function FreightCalculatorCurrencyVatBar({
  exchangeRateVnd,
  onExchangeRateChange,
  freightVatRate,
  onFreightVatChange,
  localVatRate,
  onLocalVatChange,
}: FreightCalculatorCurrencyVatBarProps) {
  return (
    <Card size="small" data-gsap-stagger>
      <Row gutter={[16, 10]} align="middle">
        <Col xs={24} sm={8} lg={6}>
          <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>
            Tỷ giá quy đổi (USD → VND)
          </div>
          <InputNumber
            size="small"
            min={1000}
            step={50}
            value={exchangeRateVnd}
            onChange={(v) => onExchangeRateChange(v ?? 25450)}
            formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            parser={(val) => Number(val?.replace(/,/g, '') ?? 25450)}
            suffix="₫"
            style={{ width: '100%' }}
          />
        </Col>
        <Col xs={24} sm={8} lg={6}>
          <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>
            VAT Cước chính (Freight)
          </div>
          <Select<VatRate>
            size="small"
            value={freightVatRate}
            onChange={onFreightVatChange}
            options={VAT_OPTIONS}
            style={{ width: '100%' }}
          />
        </Col>
        <Col xs={24} sm={8} lg={6}>
          <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>
            VAT Local Charges / Kho VN
          </div>
          <Select<VatRate>
            size="small"
            value={localVatRate}
            onChange={onLocalVatChange}
            options={VAT_OPTIONS}
            style={{ width: '100%' }}
          />
        </Col>
        <Col xs={24} lg={6}>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            Chuẩn VN: Cước quốc tế thường <strong>0% VAT</strong>; phí tại cảng/sân bay VN (THC, CFS, Doc, lao vụ) chịu <strong>8% hoặc 10% VAT</strong>.
          </Typography.Text>
        </Col>
      </Row>
    </Card>
  );
}
