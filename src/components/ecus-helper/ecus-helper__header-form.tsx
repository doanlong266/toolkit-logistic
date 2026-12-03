import { Card, Col, Form, Input, InputNumber, Row, Segmented, Select, Tag } from 'antd';
import type { CustomsDirection, CustomsHeaderInput } from '../../core/contracts/customs.contract';
import {
  CUSTOMS_OFFICES,
  CUSTOMS_PROCEDURE_CODES,
  CUSTOMS_WAREHOUSES,
  VNACCS_TRANSPORT_METHODS,
} from '../../core/data/customs.data';

export interface EcusHelperHeaderFormProps {
  header: CustomsHeaderInput;
  onChange: (next: CustomsHeaderInput) => void;
}

const INCOTERM_OPTIONS = ['EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP'].map(
  (code) => ({ value: code, label: code }),
);

export function EcusHelperHeaderForm({ header, onChange }: EcusHelperHeaderFormProps) {
  const proceduresForDir = CUSTOMS_PROCEDURE_CODES.filter((p) => p.direction === header.direction);
  const warehousesForOffice = CUSTOMS_WAREHOUSES.filter((w) => w.officeCode === header.officeCode);

  const update = <K extends keyof CustomsHeaderInput>(key: K, value: CustomsHeaderInput[K]) => {
    onChange({ ...header, [key]: value });
  };

  const handleDirectionChange = (dir: CustomsDirection) => {
    const defaultProc = dir === 'import' ? 'A11' : 'B11';
    onChange({
      ...header,
      direction: dir,
      procedureCode: defaultProc,
    });
  };

  const handleOfficeChange = (officeCode: string) => {
    const firstWh = CUSTOMS_WAREHOUSES.find((w) => w.officeCode === officeCode)?.code ?? '';
    const office = CUSTOMS_OFFICES.find((o) => o.code === officeCode);
    const nextTransport =
      office?.mode === 'air' || office?.mode === 'express' ? '1' : header.transportMethodCode;
    onChange({
      ...header,
      officeCode,
      warehouseCode: firstWh,
      transportMethodCode: nextTransport,
    });
  };

  const activeProcedure = proceduresForDir.find((p) => p.code === header.procedureCode);

  return (
    <Card
      size="small"
      title="Thông Tin Chung Tờ Khai (Header ECUS5 / VNACCS)"
      extra={
        <Tag color={header.direction === 'import' ? 'blue' : 'cyan'}>
          {header.direction === 'import' ? 'Tờ khai Nhập khẩu (IDA)' : 'Tờ khai Xuất khẩu (EDA)'}
        </Tag>
      }
      data-gsap-stagger
    >
      <Form layout="vertical" size="small">
        <Row gutter={12}>
          <Col xs={24} md={8}>
            <Form.Item label="Loại tờ khai (IDA / EDA)">
              <Segmented<CustomsDirection>
                block
                value={header.direction}
                onChange={handleDirectionChange}
                options={[
                  { label: 'Nhập Khẩu (IDA)', value: 'import' },
                  { label: 'Xuất Khẩu (EDA)', value: 'export' },
                ]}
              />
            </Form.Item>
          </Col>

          <Col xs={24} md={8}>
            <Form.Item label="Mã loại hình (QĐ 1357/QĐ-TCHQ)">
              <Select
                showSearch
                optionFilterProp="label"
                value={header.procedureCode}
                onChange={(v) => update('procedureCode', v)}
                options={proceduresForDir.map((p) => ({ value: p.code, label: p.name }))}
              />
            </Form.Item>
          </Col>

          <Col xs={24} md={8}>
            <Form.Item label="Phương thức vận chuyển">
              <Select
                value={header.transportMethodCode}
                onChange={(v) => update('transportMethodCode', v)}
                options={VNACCS_TRANSPORT_METHODS.map((m) => ({
                  value: m.code,
                  label: m.label,
                }))}
              />
            </Form.Item>
          </Col>

          <Col xs={24} md={8}>
            <Form.Item label="Chi cục Hải quan đăng ký">
              <Select
                showSearch
                optionFilterProp="label"
                value={header.officeCode}
                onChange={handleOfficeChange}
                options={CUSTOMS_OFFICES.map((o) => ({ value: o.code, label: o.name }))}
              />
            </Form.Item>
          </Col>

          <Col xs={24} md={8}>
            <Form.Item label="Địa điểm lưu kho hàng chờ thông quan">
              <Select
                showSearch
                optionFilterProp="label"
                value={header.warehouseCode}
                onChange={(v) => update('warehouseCode', v)}
                options={
                  warehousesForOffice.length > 0
                    ? warehousesForOffice.map((w) => ({ value: w.code, label: w.name }))
                    : CUSTOMS_WAREHOUSES.map((w) => ({ value: w.code, label: w.name }))
                }
              />
            </Form.Item>
          </Col>

          <Col xs={24} md={8}>
            <Form.Item label="Số Vận Đơn (B/L hoặc MAWB/HAWB)">
              <Input
                value={header.blOrAwbNo}
                onChange={(e) => update('blOrAwbNo', e.target.value.toUpperCase())}
                placeholder="VD: COSU6391827361 hoặc 180-12345675"
              />
            </Form.Item>
          </Col>

          <Col xs={12} md={4}>
            <Form.Item label="Điều kiện giá (Incoterm)">
              <Select
                value={header.incotermCode}
                onChange={(v) => update('incotermCode', v)}
                options={INCOTERM_OPTIONS}
              />
            </Form.Item>
          </Col>

          <Col xs={12} md={4}>
            <Form.Item label="Tiền tệ Hóa đơn">
              <Select<CustomsHeaderInput['invoiceCurrency']>
                value={header.invoiceCurrency}
                onChange={(v) => update('invoiceCurrency', v)}
                options={[
                  { value: 'USD', label: 'USD' },
                  { value: 'EUR', label: 'EUR' },
                  { value: 'CNY', label: 'CNY' },
                  { value: 'JPY', label: 'JPY' },
                  { value: 'VND', label: 'VND' },
                ]}
              />
            </Form.Item>
          </Col>

          <Col xs={24} md={4}>
            <Form.Item label="Tỷ giá tính thuế HQ (₫)">
              <InputNumber
                min={1}
                step={50}
                value={header.customsExchangeRateVnd}
                onChange={(v) => update('customsExchangeRateVnd', v ?? 25400)}
                formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(val) => Number(val?.replace(/,/g, '') ?? 25400)}
                style={{ width: '100%' }}
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={8} md={4}>
            <Form.Item label={`Phí VC (${header.invoiceCurrency})`}>
              <InputNumber
                min={0}
                step={50}
                disabled={header.direction === 'export'}
                value={header.freightInvoiceCurrency}
                onChange={(v) => update('freightInvoiceCurrency', v ?? 0)}
                style={{ width: '100%' }}
              />
            </Form.Item>
          </Col>

          <Col xs={12} sm={8} md={4}>
            <Form.Item label={`Phí BH (${header.invoiceCurrency})`}>
              <InputNumber
                min={0}
                step={10}
                disabled={header.direction === 'export'}
                value={header.insuranceInvoiceCurrency}
                onChange={(v) => update('insuranceInvoiceCurrency', v ?? 0)}
                style={{ width: '100%' }}
              />
            </Form.Item>
          </Col>

          <Col xs={12} sm={8} md={4}>
            <Form.Item label={`Điều chỉnh (${header.invoiceCurrency})`}>
              <InputNumber
                step={10}
                disabled={header.direction === 'export'}
                value={header.otherAdjustmentInvoiceCurrency}
                onChange={(v) => update('otherAdjustmentInvoiceCurrency', v ?? 0)}
                style={{ width: '100%' }}
              />
            </Form.Item>
          </Col>
        </Row>

        {activeProcedure && (
          <div style={{ fontSize: 12.5, color: '#64748b' }}>
            Ghi chú mã loại hình <strong>{activeProcedure.code}</strong>: {activeProcedure.notes}
          </div>
        )}
      </Form>
    </Card>
  );
}
