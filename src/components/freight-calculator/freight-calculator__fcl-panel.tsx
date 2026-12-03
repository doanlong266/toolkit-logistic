import { CopyOutlined, PrinterOutlined } from '@ant-design/icons';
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
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useMemo, useState } from 'react';
import { useToolkitServices } from '../../core/di/toolkit-context';
import type { CurrencyCode, VatRate } from '../../core/services/currency-tax.service';
import { FreightCalculatorCurrencyVatBar } from './freight-calculator__currency-vat-bar';
import { FreightCalculatorKpiStrip, type KpiStripItem } from './freight-calculator__kpi-strip';
import {
  FreightCalculatorQuoteModal,
  type QuotePrintLine,
} from './freight-calculator__quote-modal';

const formatVnd = (amount: number) => `${Math.round(amount).toLocaleString('en-US')} ₫`;

export function FreightCalculatorFclPanel() {
  const { freightCalculator } = useToolkitServices();
  const [containerCode, setContainerCode] = useState<string>("20'DC");
  const [containerCount, setContainerCount] = useState<number>(1);
  const [oceanFreightPerContUsd, setOceanFreightPerContUsd] = useState<number>(480);
  const [carrierSurchargesPerContUsd, setCarrierSurchargesPerContUsd] = useState<number>(120);
  const [localCurrency, setLocalCurrency] = useState<CurrencyCode>('VND');
  const [thcPerCont, setThcPerCont] = useState<number>(3500000);
  const [sealFeePerCont, setSealFeePerCont] = useState<number>(250000);
  const [blDocFee, setBlDocFee] = useState<number>(1100000);
  const [truckingVnd, setTruckingVnd] = useState<number>(2800000);
  const [customsFeeVnd, setCustomsFeeVnd] = useState<number>(1500000);
  const [exchangeRateVnd, setExchangeRateVnd] = useState<number>(25450);
  const [freightVatRate, setFreightVatRate] = useState<VatRate>(0);
  const [localVatRate, setLocalVatRate] = useState<VatRate>(8);
  const [lclCompareRatePerWmUsd, setLclCompareRatePerWmUsd] = useState<number>(35);
  const [lclCompareLocalPerWmVnd, setLclCompareLocalPerWmVnd] = useState<number>(1000000);
  const [quoteOpen, setQuoteOpen] = useState(false);

  const handleLocalCurrencyChange = (nextCurrency: CurrencyCode) => {
    if (nextCurrency === localCurrency) return;
    const safeRate = Math.max(1, exchangeRateVnd || 25450);
    if (nextCurrency === 'VND') {
      setThcPerCont(Math.round(thcPerCont * safeRate));
      setSealFeePerCont(Math.round(sealFeePerCont * safeRate));
      setBlDocFee(Math.round(blDocFee * safeRate));
    } else {
      setThcPerCont(Number((thcPerCont / safeRate).toFixed(2)));
      setSealFeePerCont(Number((sealFeePerCont / safeRate).toFixed(2)));
      setBlDocFee(Number((blDocFee / safeRate).toFixed(2)));
    }
    setLocalCurrency(nextCurrency);
  };

  const result = useMemo(
    () =>
      freightCalculator.calculateSeaFcl({
        containerCode,
        containerCount,
        oceanFreightPerContUsd,
        carrierSurchargesPerContUsd,
        localCurrency,
        thcPerCont,
        sealFeePerCont,
        blDocFee,
        truckingVnd,
        customsFeeVnd,
        exchangeRateVnd,
        freightVatRate,
        localVatRate,
        lclCompareRatePerWmUsd,
        lclCompareLocalPerWmVnd,
      }),
    [
      freightCalculator,
      containerCode,
      containerCount,
      oceanFreightPerContUsd,
      carrierSurchargesPerContUsd,
      localCurrency,
      thcPerCont,
      sealFeePerCont,
      blDocFee,
      truckingVnd,
      customsFeeVnd,
      exchangeRateVnd,
      freightVatRate,
      localVatRate,
      lclCompareRatePerWmUsd,
      lclCompareLocalPerWmVnd,
    ],
  );

  const kpiItems: KpiStripItem[] = [
    {
      key: 'fcl-of',
      label: `Cước Biển + Phụ Phí (${result.containerCount} × ${result.containerCode})`,
      numericValue: result.freightAndSurchargesUsd,
      decimals: 2,
      unit: 'USD',
      subtitle: formatVnd(result.freightAndSurchargesVnd),
      variant: 'sea',
    },
    {
      key: 'fcl-local',
      label: 'Local Cảng & Nội Địa VN',
      numericValue: result.localAndInlandVnd,
      decimals: 0,
      unit: '₫',
      subtitle: `Cảng: ${formatVnd(result.localPortChargesVnd)} + Trucking/HQ: ${formatVnd(result.truckingAndCustomsVnd)}`,
    },
    {
      key: 'fcl-breakeven',
      label: 'Điểm Hòa Vốn vs LCL',
      numericValue: result.breakEvenCbm ?? 0,
      decimals: 1,
      unit: 'CBM',
      subtitle: 'Từ mức này trở lên đi FCL rẻ hơn LCL',
      variant: 'sea',
    },
    {
      key: 'fcl-total',
      label: 'Tổng Thanh Toán Sau VAT (VND)',
      numericValue: result.estimatedTotalVnd,
      decimals: 0,
      unit: '₫',
      subtitle: `Chưa VAT: ${formatVnd(result.totalBeforeVatVnd)} + VAT: ${formatVnd(result.totalVatVnd)}`,
      variant: 'sea',
    },
  ];

  const quoteLines: QuotePrintLine[] = [
    {
      key: 'of',
      description: `Cước biển O/F & Phụ phí tuyến (${result.containerCount} × ${result.containerCode})`,
      unit: `${result.containerCount} Cont`,
      netVnd: result.freightAndSurchargesVnd,
      vatRate: `${freightVatRate}%`,
      vatVnd: result.freightVatVnd,
      grossVnd: result.freightAndSurchargesVnd + result.freightVatVnd,
    },
    {
      key: 'local',
      description: 'Local Charges tại cảng VN (THC, Seal, B/L) + Trucking & Hải quan',
      unit: 'Lô / Cont',
      netVnd: result.localAndInlandVnd,
      vatRate: `${localVatRate}%`,
      vatVnd: result.localVatVnd,
      grossVnd: result.localAndInlandVnd + result.localVatVnd,
    },
  ];

  const handleCopyQuote = async () => {
    const lines = [
      `[SEA FCL QUOTATION - ${result.containerCount} × ${result.containerCode} | TỶ GIÁ ${exchangeRateVnd.toLocaleString('en-US')} ₫]`,
      `- Ocean Freight + EBS/LSS/PSS: $${result.freightAndSurchargesUsd.toFixed(2)} (${formatVnd(result.freightAndSurchargesVnd)})`,
      `- Local Charges Cảng (THC/Seal/BL): ${formatVnd(result.localPortChargesVnd)}`,
      `- Trucking & Hải quan: ${formatVnd(result.truckingAndCustomsVnd)}`,
      `- Tổng chưa VAT: ${formatVnd(result.totalBeforeVatVnd)}`,
      `- Thuế VAT: ${formatVnd(result.totalVatVnd)}`,
      `- TỔNG THANH TOÁN SAU VAT: ${formatVnd(result.estimatedTotalVnd)}`,
      result.breakEvenCbm !== null ? `- Điểm hòa vốn so với LCL: ${result.breakEvenCbm} CBM` : '',
    ].filter(Boolean);
    await navigator.clipboard.writeText(lines.join('\n'));
    message.success('Đã copy báo giá FCL vào clipboard!');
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

      {result.breakEvenCbm !== null && (
        <Alert
          type="info"
          showIcon
          message={
            <span>
              Điểm hòa vốn LCL vs FCL (cảng-tới-cảng): Từ <strong>{result.breakEvenCbm} CBM</strong> trở lên, book nguyên container{' '}
              <Tag color="cyan">{result.containerCode}</Tag> sẽ tiết kiệm hơn so với đi hàng lẻ LCL!
            </span>
          }
        />
      )}

      <div className="freight-calculator__panel-grid">
        <Card
          size="small"
          title="Đơn Giá Cước Biển FCL, Local Cảng & Nội Địa"
          extra={
            <Space size={6}>
              <Button icon={<CopyOutlined />} size="small" onClick={handleCopyQuote}>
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
              <Col xs={12} sm={6}>
                <Form.Item label="Loại Cont">
                  <Select
                    value={containerCode}
                    onChange={setContainerCode}
                    options={["20'DC", "40'DC", "40'HC", "45'HC", "20'RF", "40'RH"].map((c) => ({
                      value: c,
                      label: c,
                    }))}
                  />
                </Form.Item>
              </Col>
              <Col xs={12} sm={6}>
                <Form.Item label="Số lượng">
                  <InputNumber
                    min={1}
                    max={99}
                    value={containerCount}
                    onChange={(v) => setContainerCount(v ?? 1)}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={12} sm={6}>
                <Form.Item label="O/F ($/cont)">
                  <InputNumber
                    min={0}
                    step={25}
                    value={oceanFreightPerContUsd}
                    onChange={(v) => setOceanFreightPerContUsd(v ?? 0)}
                    prefix="$"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={12} sm={6}>
                <Form.Item label="EBS/LSS/PSS ($/cont)">
                  <InputNumber
                    min={0}
                    step={10}
                    value={carrierSurchargesPerContUsd}
                    onChange={(v) => setCarrierSurchargesPerContUsd(v ?? 0)}
                    prefix="$"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item label="Tiền tệ Local Charges Cảng (THC, Seal, B/L)">
              <Segmented<CurrencyCode>
                block
                value={localCurrency}
                onChange={handleLocalCurrencyChange}
                options={[
                  { label: 'VND (₫) — Chuẩn tại cảng VN', value: 'VND' },
                  { label: 'USD ($)', value: 'USD' },
                ]}
              />
            </Form.Item>

            <Row gutter={12}>
              <Col xs={24} sm={8}>
                <Form.Item label={`THC (${localCurrency}/cont)`}>
                  <InputNumber
                    min={0}
                    step={localCurrency === 'VND' ? 100000 : 10}
                    value={thcPerCont}
                    onChange={(v) => setThcPerCont(v ?? 0)}
                    formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(val) => Number(val?.replace(/,/g, '') ?? 0)}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={12} sm={8}>
                <Form.Item label={`Phí Seal (${localCurrency}/cont)`}>
                  <InputNumber
                    min={0}
                    step={localCurrency === 'VND' ? 50000 : 2}
                    value={sealFeePerCont}
                    onChange={(v) => setSealFeePerCont(v ?? 0)}
                    formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(val) => Number(val?.replace(/,/g, '') ?? 0)}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={12} sm={8}>
                <Form.Item label={`Phí B/L (${localCurrency}/lô)`}>
                  <InputNumber
                    min={0}
                    step={localCurrency === 'VND' ? 100000 : 5}
                    value={blDocFee}
                    onChange={(v) => setBlDocFee(v ?? 0)}
                    formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(val) => Number(val?.replace(/,/g, '') ?? 0)}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12}>
                <Form.Item label="Cước Trucking kéo cont (VND/lô)">
                  <InputNumber
                    min={0}
                    step={100000}
                    value={truckingVnd}
                    onChange={(v) => setTruckingVnd(v ?? 0)}
                    formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(val) => Number(val?.replace(/,/g, '') ?? 0)}
                    suffix="₫"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item label="Phí dịch vụ Hải quan (VND/lô)">
                  <InputNumber
                    min={0}
                    step={100000}
                    value={customsFeeVnd}
                    onChange={(v) => setCustomsFeeVnd(v ?? 0)}
                    formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(val) => Number(val?.replace(/,/g, '') ?? 0)}
                    suffix="₫"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Card>

        <Card
          size="small"
          title="So Sánh Điểm Hòa Vốn LCL vs FCL & Chi Tiết VAT"
          data-gsap-stagger
        >
          <Form layout="vertical" size="small">
            <Row gutter={12}>
              <Col xs={24} sm={12}>
                <Form.Item label="Giá LCL tham chiếu (USD / W/M)">
                  <InputNumber
                    min={0}
                    step={5}
                    value={lclCompareRatePerWmUsd}
                    onChange={(v) => setLclCompareRatePerWmUsd(v ?? 0)}
                    prefix="$"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item label="Local LCL (CFS + THC, VND/W/M)">
                  <InputNumber
                    min={0}
                    step={50000}
                    value={lclCompareLocalPerWmVnd}
                    onChange={(v) => setLclCompareLocalPerWmVnd(v ?? 0)}
                    formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(val) => Number(val?.replace(/,/g, '') ?? 0)}
                    suffix="₫"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Form>

          <Divider style={{ margin: '4px 0 12px' }} />

          <Table<QuotePrintLine>
            size="small"
            pagination={false}
            rowKey="key"
            dataSource={quoteLines}
            columns={[
              { title: 'Hạng mục', dataIndex: 'description' },
              {
                title: 'Trước VAT',
                dataIndex: 'netVnd',
                align: 'right',
                render: (v: number) => formatVnd(v),
              },
              { title: 'VAT', dataIndex: 'vatRate', align: 'center', width: 60 },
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

          <Typography.Text type="secondary" style={{ display: 'block', marginTop: 12, fontSize: 12.5 }}>
            Mẹo báo giá: Bấm nút <strong>In / PDF</strong> để xuất phiếu báo giá hoàn chỉnh gửi khách hàng qua Email hoặc Zalo.
          </Typography.Text>
        </Card>
      </div>

      <FreightCalculatorQuoteModal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        modeTitle={`Sea Freight FCL — ${result.containerCount} × ${result.containerCode}`}
        cargoSummary={`${result.containerCount} × ${result.containerCode} (Full Container Load)`}
        exchangeRateVnd={exchangeRateVnd}
        lines={quoteLines}
        totalBeforeVatVnd={result.totalBeforeVatVnd}
        totalVatVnd={result.totalVatVnd}
        totalAfterVatVnd={result.estimatedTotalVnd}
      />
    </div>
  );
}
