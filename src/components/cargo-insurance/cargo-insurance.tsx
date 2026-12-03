import { CopyOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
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
  Statistic,
  Tag,
  Typography,
} from 'antd';
import { useMemo, useState } from 'react';
import { useGsapSectionReveal } from '../../core/animations/use-gsap-entrance';
import type { TransportMode } from '../../core/contracts/freight.contract';
import type { InsuranceClause } from '../../core/contracts/operations.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';
import './cargo-insurance.css';

const formatVnd = (val: number) => `${Math.round(val).toLocaleString('en-US')} ₫`;

export function CargoInsurance() {
  const { insuranceCalculator } = useToolkitServices();
  const [mode, setMode] = useState<TransportMode>('sea');
  const [invoiceValueUsd, setInvoiceValueUsd] = useState<number>(48000);
  const [freightAndOtherUsd, setFreightAndOtherUsd] = useState<number>(2000);
  const [upliftPct, setUpliftPct] = useState<number>(110);
  const [clause, setClause] = useState<InsuranceClause>('ICC-A');
  const [premiumRatePct, setPremiumRatePct] = useState<number>(0.18);
  const [minimumPremiumUsd, setMinimumPremiumUsd] = useState<number>(25);
  const [exchangeRateVnd, setExchangeRateVnd] = useState<number>(25450);
  const [grossWeightKg, setGrossWeightKg] = useState<number>(4500);
  const [packageCount, setPackageCount] = useState<number>(12);

  const sectionRef = useGsapSectionReveal(`ins-${mode}`);

  const handleClauseChange = (nextClause: InsuranceClause) => {
    setClause(nextClause);
    setPremiumRatePct(nextClause === 'ICC-A' ? 0.18 : 0.09);
  };

  const result = useMemo(
    () =>
      insuranceCalculator.calculate({
        mode,
        invoiceValueUsd,
        freightAndOtherUsd,
        upliftPct,
        clause,
        premiumRatePct,
        minimumPremiumUsd,
        exchangeRateVnd,
        grossWeightKg,
        packageCount,
      }),
    [
      insuranceCalculator,
      mode,
      invoiceValueUsd,
      freightAndOtherUsd,
      upliftPct,
      clause,
      premiumRatePct,
      minimumPremiumUsd,
      exchangeRateVnd,
      grossWeightKg,
      packageCount,
    ],
  );

  const handleCopyAdvisory = async () => {
    const lines = [
      `[DỰ TOÁN BẢO HIỂM HÀNG HÓA - ${clause} (${mode === 'sea' ? 'SEA' : 'AIR'})]`,
      `- Giá trị CIF/CIP cơ sở: $${result.cifBaseUsd.toLocaleString('en-US')}`,
      `- Giá trị bảo hiểm (${upliftPct}%): $${result.insuredValueUsd.toLocaleString('en-US')} (${formatVnd(result.insuredValueVnd)})`,
      `- Phí bảo hiểm (${premiumRatePct}% | Min $${minimumPremiumUsd}): $${result.premiumUsd.toFixed(2)} (${formatVnd(result.premiumVnd)})`,
      `- Giới hạn bồi thường mặc định của hãng vận tải (${result.carrierLiabilityBasisLabel}): ~ $${result.carrierLiabilityEstimateUsd.toFixed(0)} USD`,
      `- Rủi ro chênh lệch nếu KHÔNG mua bảo hiểm: $${result.protectionGapUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })} USD`,
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    message.success('Đã copy bảng tư vấn bảo hiểm hàng hóa!');
  };

  return (
    <div ref={sectionRef} className="cargo-insurance">
      <div className="cargo-insurance__kpi-grid">
        <div className="cargo-insurance__kpi-card" data-gsap-stagger>
          <Statistic
            title={`Giá Trị Bảo Hiểm (${upliftPct}% CIF)`}
            value={`$${result.insuredValueUsd.toLocaleString('en-US')}`}
          />
          <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
            {formatVnd(result.insuredValueVnd)}
          </div>
        </div>
        <div className="cargo-insurance__kpi-card" data-gsap-stagger>
          <Statistic
            title={`Phí Bảo Hiểm Dự Kiến (${clause})`}
            value={`$${result.premiumUsd.toFixed(2)}`}
            valueStyle={{ color: '#0891b2' }}
          />
          <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
            {formatVnd(result.premiumVnd)}
          </div>
        </div>
        <div className="cargo-insurance__kpi-card" data-gsap-stagger>
          <Statistic
            title="Trách Nhiệm Hãng Vận Tải Tối Đa"
            value={`$${Math.round(result.carrierLiabilityEstimateUsd).toLocaleString('en-US')}`}
          />
          <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
            {result.carrierLiabilityLimitSdr.toLocaleString('en-US', { maximumFractionDigits: 0 })} SDR
          </div>
        </div>
        <div className="cargo-insurance__kpi-card cargo-insurance__kpi-card--gap" data-gsap-stagger>
          <Statistic
            title="Khoảng Hụt Bồi Thường Nếu Không Mua BH"
            value={`$${Math.round(result.protectionGapUsd).toLocaleString('en-US')}`}
            valueStyle={{ color: '#ea580c' }}
          />
          <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
            Phần thiệt hại chủ hàng tự chịu
          </div>
        </div>
      </div>

      <div className="cargo-insurance__grid">
        <Card
          size="small"
          title="Tham Số Tính Bảo Hiểm Hàng Hóa (ICC A / ICC C)"
          extra={
            <Button size="small" icon={<CopyOutlined />} onClick={handleCopyAdvisory}>
              Copy Tư Vấn
            </Button>
          }
          data-gsap-stagger
        >
          <Form layout="vertical" size="small">
            <Form.Item label="Phương thức vận tải">
              <Segmented<TransportMode>
                block
                value={mode}
                onChange={setMode}
                options={[
                  { label: 'Đường Biển (Hague-Visby)', value: 'sea' },
                  { label: 'Đường Hàng Không (Montreal)', value: 'air' },
                ]}
              />
            </Form.Item>

            <Form.Item label="Điều kiện bảo hiểm (Institute Cargo Clauses)">
              <Segmented<InsuranceClause>
                block
                value={clause}
                onChange={handleClauseChange}
                options={[
                  { label: 'ICC (A) — All Risks (Bắt buộc với CIP)', value: 'ICC-A' },
                  { label: 'ICC (C) — Tối thiểu (CIF)', value: 'ICC-C' },
                ]}
              />
            </Form.Item>

            <Row gutter={12}>
              <Col xs={24} sm={12}>
                <Form.Item label="Trị giá hóa đơn FOB/EXW (USD)">
                  <InputNumber
                    min={0}
                    step={500}
                    value={invoiceValueUsd}
                    onChange={(v) => setInvoiceValueUsd(v ?? 0)}
                    prefix="$"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item label="Cước + Phụ phí (USD)">
                  <InputNumber
                    min={0}
                    step={100}
                    value={freightAndOtherUsd}
                    onChange={(v) => setFreightAndOtherUsd(v ?? 0)}
                    prefix="$"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>

              <Col xs={12} sm={8}>
                <Form.Item label="Mức cộng (Uplift %)">
                  <InputNumber
                    min={100}
                    max={130}
                    value={upliftPct}
                    onChange={(v) => setUpliftPct(v ?? 110)}
                    suffix="%"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={12} sm={8}>
                <Form.Item label="Tỷ lệ phí BH (%)">
                  <InputNumber
                    min={0.01}
                    max={5}
                    step={0.02}
                    value={premiumRatePct}
                    onChange={(v) => setPremiumRatePct(v ?? 0.18)}
                    suffix="%"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={8}>
                <Form.Item label="Phí tối thiểu (Min USD)">
                  <InputNumber
                    min={0}
                    step={5}
                    value={minimumPremiumUsd}
                    onChange={(v) => setMinimumPremiumUsd(v ?? 25)}
                    prefix="$"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>

              <Col xs={12} sm={8}>
                <Form.Item label="Gross Weight (kg)">
                  <InputNumber
                    min={0}
                    value={grossWeightKg}
                    onChange={(v) => setGrossWeightKg(v ?? 0)}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={12} sm={8}>
                <Form.Item label="Số kiện (Packages)">
                  <InputNumber
                    min={1}
                    value={packageCount}
                    onChange={(v) => setPackageCount(v ?? 1)}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={8}>
                <Form.Item label="Tỷ giá USD → VND">
                  <InputNumber
                    min={1000}
                    step={50}
                    value={exchangeRateVnd}
                    onChange={(v) => setExchangeRateVnd(v ?? 25450)}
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
          title="So Sánh Bồi Thường Theo Công Ước Quốc Tế"
          extra={<Tag color="blue" icon={<SafetyCertificateOutlined />}>{clause}</Tag>}
          data-gsap-stagger
        >
          <Alert
            type={result.protectionGapUsd > 0 ? 'warning' : 'success'}
            showIcon
            message={`Nếu tổn thất toàn bộ xảy ra mà không mua bảo hiểm, theo ${result.carrierLiabilityBasisLabel}, hãng vận tải chỉ bồi thường tối đa khoảng $${Math.round(result.carrierLiabilityEstimateUsd).toLocaleString('en-US')} USD (tương đương ~1.33 USD/SDR).`}
          />
          <Divider style={{ margin: '14px 0' }} />
          <Typography.Paragraph style={{ fontSize: 13.5, lineHeight: 1.65 }}>
            <strong>Phân biệt nhanh cho Sales & CS:</strong>
            <ul style={{ paddingLeft: 18, marginTop: 6 }}>
              <li>
                <strong>ICC (A) — All Risks:</strong> Bảo hiểm mọi rủi ro (trừ các loại trừ như nội tỳ, chiến tranh, đóng gói sai quy cách). Bắt buộc theo Incoterm <strong>CIP 2020</strong>.
              </li>
              <li>
                <strong>ICC (C) — Tối thiểu:</strong> Chỉ bồi thường các tổn thất lớn (cháy nổ, chìm tàu, mắc cạn, đâm va). Áp dụng mặc định cho <strong>CIF 2020</strong>.
              </li>
              <li>
                <strong>Tại sao tính 110% CIF?</strong> 10% cộng thêm nhằm bù đắp lợi nhuận kỳ vọng và chi phí xử lý khiếu nại của người nhập khẩu.
              </li>
            </ul>
          </Typography.Paragraph>
        </Card>
      </div>
    </div>
  );
}
