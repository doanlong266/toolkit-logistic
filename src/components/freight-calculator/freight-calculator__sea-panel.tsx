import { CopyOutlined, InfoCircleOutlined, PrinterOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  Divider,
  Form,
  InputNumber,
  message,
  Row,
  Segmented,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useMemo, useState } from 'react';
import type { CargoPackage } from '../../core/contracts/freight.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';
import type { CurrencyCode, VatRate } from '../../core/services/currency-tax.service';
import { FreightCalculatorCurrencyVatBar } from './freight-calculator__currency-vat-bar';
import { FreightCalculatorKpiStrip, type KpiStripItem } from './freight-calculator__kpi-strip';
import {
  FreightCalculatorQuoteModal,
  type QuotePrintLine,
} from './freight-calculator__quote-modal';

export interface FreightCalculatorSeaPanelProps {
  packages: CargoPackage[];
  onSwitchToContainerPlanner?: () => void;
}

const formatVnd = (amount: number) => `${Math.round(amount).toLocaleString('en-US')} ₫`;

export function FreightCalculatorSeaPanel({
  packages,
  onSwitchToContainerPlanner,
}: FreightCalculatorSeaPanelProps) {
  const { freightCalculator } = useToolkitServices();
  const [lclRatePerWm, setLclRatePerWm] = useState<number>(35);
  const [localCurrency, setLocalCurrency] = useState<CurrencyCode>('VND');
  const [cfsFeePerWm, setCfsFeePerWm] = useState<number>(550000);
  const [thcFeePerWm, setThcFeePerWm] = useState<number>(450000);
  const [docFee, setDocFee] = useState<number>(1100000);
  const [minimumWm, setMinimumWm] = useState<number>(1);
  const [exchangeRateVnd, setExchangeRateVnd] = useState<number>(25450);
  const [freightVatRate, setFreightVatRate] = useState<VatRate>(0);
  const [localVatRate, setLocalVatRate] = useState<VatRate>(8);
  const [quoteOpen, setQuoteOpen] = useState(false);

  const handleLocalCurrencyChange = (nextCurrency: CurrencyCode) => {
    if (nextCurrency === localCurrency) {
      return;
    }
    const safeRate = Math.max(1, exchangeRateVnd || 25450);
    if (nextCurrency === 'VND') {
      setCfsFeePerWm(Math.round(cfsFeePerWm * safeRate));
      setThcFeePerWm(Math.round(thcFeePerWm * safeRate));
      setDocFee(Math.round(docFee * safeRate));
    } else {
      setCfsFeePerWm(Number((cfsFeePerWm / safeRate).toFixed(2)));
      setThcFeePerWm(Number((thcFeePerWm / safeRate).toFixed(2)));
      setDocFee(Number((docFee / safeRate).toFixed(2)));
    }
    setLocalCurrency(nextCurrency);
  };

  const result = useMemo(
    () =>
      freightCalculator.calculateSeaLcl({
        packages,
        lclRatePerWm,
        cfsFeePerWm,
        thcFeePerWm,
        docFee,
        minimumWm,
        localCurrency,
        exchangeRateVnd,
        freightVatRate,
        localVatRate,
      }),
    [
      freightCalculator,
      packages,
      lclRatePerWm,
      cfsFeePerWm,
      thcFeePerWm,
      docFee,
      minimumWm,
      localCurrency,
      exchangeRateVnd,
      freightVatRate,
      localVatRate,
    ],
  );

  const kpiItems: KpiStripItem[] = [
    {
      key: 'cbm',
      label: 'Tổng Thể Tích (CBM)',
      numericValue: result.totalVolumeCbm,
      decimals: 3,
      unit: 'm³',
      subtitle: `${result.totalPackages} kiện • ${result.totalGrossWeightTon.toFixed(3)} MT`,
      variant: 'sea',
    },
    {
      key: 'wm',
      label: 'Revenue Ton (Tính Cước W/M)',
      numericValue: result.billableWm,
      decimals: 3,
      unit: 'W/M',
      subtitle:
        result.billingBasis === 'volume'
          ? 'Tính theo Thể tích (CBM ≥ Tấn)'
          : 'Tính theo Trọng lượng (Tấn > CBM)',
      variant: 'sea',
    },
    {
      key: 'cost-usd',
      label: 'Tổng Quy Đổi (Chưa VAT)',
      numericValue: result.estimatedTotalCost,
      decimals: 2,
      unit: 'USD',
      subtitle: `O/F: $${result.estimatedFreightCost.toFixed(2)} + Local: $${result.estimatedLocalCharges.toFixed(2)}`,
    },
    {
      key: 'cost-vnd',
      label: 'Tổng Thanh Toán Sau VAT (VND)',
      numericValue: result.estimatedTotalVnd,
      decimals: 0,
      unit: '₫',
      subtitle: `Chưa VAT: ${formatVnd(result.totalBeforeVatVnd)} + VAT: ${formatVnd(result.totalVatVnd)}`,
      variant: 'sea',
    },
  ];

  const handleCopySummary = async () => {
    const lines = [
      `[SEA LCL QUOTATION - W/M 1:1000 | TỶ GIÁ ${exchangeRateVnd.toLocaleString('en-US')} ₫]`,
      `- Số kiện: ${result.totalPackages} pcs | Thể tích: ${result.totalVolumeCbm.toFixed(3)} CBM`,
      `- Trọng lượng: ${result.totalGrossWeightKg.toFixed(1)} kg (${result.totalGrossWeightTon.toFixed(3)} MT)`,
      `- Revenue Ton (Billable W/M): ${result.billableWm.toFixed(3)} RT`,
      `- Ocean Freight (${result.billableWm.toFixed(2)} × $${lclRatePerWm}): $${result.estimatedFreightCost.toFixed(2)} (${formatVnd(result.freightCostVnd)})`,
      `- Local Charges VN (CFS/THC/Doc): ${formatVnd(result.localChargesVnd)}`,
      `- Tổng chưa VAT: ${formatVnd(result.totalBeforeVatVnd)}`,
      `- Thuế VAT (O/F ${freightVatRate}% / Local ${localVatRate}%): ${formatVnd(result.totalVatVnd)}`,
      `- TỔNG THANH TOÁN SAU VAT: ${formatVnd(result.estimatedTotalVnd)}`,
      `- Gợi ý container nếu đi FCL: ${result.recommendedContainerCode}`,
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    message.success('Đã copy báo giá Sea LCL (kèm VND & VAT) vào clipboard!');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <FreightCalculatorKpiStrip items={kpiItems} />

      <FreightCalculatorCurrencyVatBar
        exchangeRateVnd={exchangeRateVnd}
        onExchangeRateChange={setExchangeRateVnd}
        freightVatRate={freightVatRate}
        onFreightVatChange={setFreightVatRate}
        localVatRate={localVatRate}
        onLocalVatChange={setLocalVatRate}
      />

      {result.shouldConsiderFcl && (
        <Alert
          type="warning"
          showIcon
          icon={<InfoCircleOutlined />}
          message={`Lô hàng đạt ${result.totalVolumeCbm.toFixed(2)} CBM / ${result.totalGrossWeightTon.toFixed(2)} Tấn — Nên so sánh giá đi nguyên container (${result.recommendedContainerCode}) thay vì LCL để tiết kiệm chi phí và hạn chế rủi ro!`}
          action={
            onSwitchToContainerPlanner && (
              <Button size="small" type="primary" onClick={onSwitchToContainerPlanner}>
                Kiểm tra Xếp Cont
              </Button>
            )
          }
        />
      )}

      <div className="freight-calculator__panel-grid">
        <Card
          size="small"
          title="Đơn Giá Cước Biển LCL (USD) & Local Charges Tại VN"
          extra={
            <Space size={6}>
              <Button icon={<CopyOutlined />} size="small" onClick={handleCopySummary}>
                Copy Báo Giá
              </Button>
              <Button
                type="primary"
                icon={<PrinterOutlined />}
                size="small"
                onClick={() => setQuoteOpen(true)}
              >
                In / PDF
              </Button>
            </Space>
          }
          data-gsap-stagger
        >
          <Form layout="vertical" size="small">
            <Row gutter={12}>
              <Col xs={24} sm={12}>
                <Form.Item label="Cước biển O/F (USD per W/M)">
                  <InputNumber
                    min={0}
                    step={5}
                    value={lclRatePerWm}
                    onChange={(v) => setLclRatePerWm(v ?? 0)}
                    prefix="$"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item label="Mức tối thiểu (Min W/M)">
                  <InputNumber
                    min={0.5}
                    step={0.5}
                    value={minimumWm}
                    onChange={(v) => setMinimumWm(v ?? 1)}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item label="Đơn vị tiền tệ Local Charges (CFS, THC, B/L Doc)">
              <Segmented<CurrencyCode>
                block
                value={localCurrency}
                onChange={handleLocalCurrencyChange}
                options={[
                  { label: 'VND (₫) — Phổ biến tại cảng VN', value: 'VND' },
                  { label: 'USD ($) — Niêm yết ngoại tệ', value: 'USD' },
                ]}
              />
            </Form.Item>

            <Row gutter={12}>
              <Col xs={24} sm={8}>
                <Form.Item label={`Phí CFS (${localCurrency}/W/M)`}>
                  <InputNumber
                    min={0}
                    step={localCurrency === 'VND' ? 50000 : 2}
                    value={cfsFeePerWm}
                    onChange={(v) => setCfsFeePerWm(v ?? 0)}
                    formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(val) => Number(val?.replace(/,/g, '') ?? 0)}
                    prefix={localCurrency === 'USD' ? '$' : undefined}
                    suffix={localCurrency === 'VND' ? '₫' : undefined}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={8}>
                <Form.Item label={`Phí THC (${localCurrency}/W/M)`}>
                  <InputNumber
                    min={0}
                    step={localCurrency === 'VND' ? 50000 : 2}
                    value={thcFeePerWm}
                    onChange={(v) => setThcFeePerWm(v ?? 0)}
                    formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(val) => Number(val?.replace(/,/g, '') ?? 0)}
                    prefix={localCurrency === 'USD' ? '$' : undefined}
                    suffix={localCurrency === 'VND' ? '₫' : undefined}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={8}>
                <Form.Item label={`Phí B/L / Doc (${localCurrency}/lô)`}>
                  <InputNumber
                    min={0}
                    step={localCurrency === 'VND' ? 100000 : 5}
                    value={docFee}
                    onChange={(v) => setDocFee(v ?? 0)}
                    formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(val) => Number(val?.replace(/,/g, '') ?? 0)}
                    prefix={localCurrency === 'USD' ? '$' : undefined}
                    suffix={localCurrency === 'VND' ? '₫' : undefined}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Divider style={{ margin: '8px 0 12px' }} />

            <Table
              size="small"
              pagination={false}
              rowKey="item"
              dataSource={[
                {
                  item: '1. Cước biển O/F (USD quy đổi)',
                  netVnd: result.freightCostVnd,
                  vatRate: `${freightVatRate}%`,
                  vatVnd: result.freightVatVnd,
                },
                {
                  item: '2. Local Charges VN (CFS + THC + B/L)',
                  netVnd: result.localChargesVnd,
                  vatRate: `${localVatRate}%`,
                  vatVnd: result.localVatVnd,
                },
              ]}
              columns={[
                { title: 'Hạng mục', dataIndex: 'item' },
                {
                  title: 'Trước VAT',
                  dataIndex: 'netVnd',
                  align: 'right',
                  render: (v: number) => formatVnd(v),
                },
                { title: 'VAT', dataIndex: 'vatRate', align: 'center', width: 65 },
                {
                  title: 'Tiền thuế',
                  dataIndex: 'vatVnd',
                  align: 'right',
                  render: (v: number) => formatVnd(v),
                },
              ]}
              footer={() => (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                  <span>Tổng thanh toán sau VAT:</span>
                  <span style={{ color: '#0891b2', fontSize: 15 }}>
                    {formatVnd(result.estimatedTotalVnd)}
                  </span>
                </div>
              )}
            />
          </Form>
        </Card>

        <Card size="small" title="Phân Tích Đề Xuất Đóng Hàng (Sea Advisory)" data-gsap-stagger>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Cơ sở tính cước (Billing Basis):</span>
              <Tag color={result.billingBasis === 'volume' ? 'cyan' : 'orange'}>
                {result.billingBasis === 'volume' ? 'Theo Thể Tích (CBM)' : 'Theo Trọng Lượng (MT)'}
              </Tag>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Loại Container khuyến nghị nếu đi FCL:</span>
              <Tag color="blue" style={{ fontWeight: 700 }}>
                {result.recommendedContainerCode}
              </Tag>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Tỷ trọng hàng (Weight / Volume Ratio):</span>
              <strong>
                {result.totalVolumeCbm > 0
                  ? `${(result.totalGrossWeightKg / result.totalVolumeCbm).toFixed(0)} kg / m³`
                  : '0 kg / m³'}
              </strong>
            </div>
            <Divider style={{ margin: '4px 0' }} />
            <Typography.Text type="secondary" style={{ fontSize: 12.5 }}>
              Mẹo nghiệp vụ VN: Khi xuất hóa đơn GTGT cho hàng LCL, cước biển quốc tế (O/F) thường chịu <strong>0% VAT</strong>, còn các phí tại cảng VN (CFS, THC, B/L, D/O) chịu <strong>8% hoặc 10% VAT</strong>. Hàng &gt; 14 CBM nên xin thêm báo giá FCL 20&apos;DC để so sánh.
            </Typography.Text>
          </div>
        </Card>
      </div>

      <FreightCalculatorQuoteModal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        modeTitle="Sea Freight LCL (W/M 1:1000)"
        cargoSummary={`${result.totalPackages} kiện • ${result.totalVolumeCbm.toFixed(3)} CBM • ${result.totalGrossWeightKg.toFixed(1)} kg (Billable ${result.billableWm.toFixed(3)} W/M)`}
        exchangeRateVnd={exchangeRateVnd}
        lines={
          [
            {
              key: 'sea-lcl-of',
              description: `Cước biển hàng lẻ O/F (${result.billableWm.toFixed(3)} W/M × $${lclRatePerWm})`,
              unit: `${result.billableWm.toFixed(2)} W/M`,
              netVnd: result.freightCostVnd,
              vatRate: `${freightVatRate}%`,
              vatVnd: result.freightVatVnd,
              grossVnd: result.freightCostVnd + result.freightVatVnd,
            },
            {
              key: 'sea-lcl-local',
              description: 'Local Charges tại cảng VN (CFS + THC + B/L Doc)',
              unit: 'Lô / W/M',
              netVnd: result.localChargesVnd,
              vatRate: `${localVatRate}%`,
              vatVnd: result.localVatVnd,
              grossVnd: result.localChargesVnd + result.localVatVnd,
            },
          ] satisfies QuotePrintLine[]
        }
        totalBeforeVatVnd={result.totalBeforeVatVnd}
        totalVatVnd={result.totalVatVnd}
        totalAfterVatVnd={result.estimatedTotalVnd}
      />
    </div>
  );
}
