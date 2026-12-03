import { CopyOutlined, InfoCircleOutlined } from '@ant-design/icons';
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
  Tag,
  Typography,
} from 'antd';
import { useMemo, useState } from 'react';
import type { CargoPackage } from '../../core/contracts/freight.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';
import { FreightCalculatorKpiStrip, type KpiStripItem } from './freight-calculator__kpi-strip';

export interface FreightCalculatorSeaPanelProps {
  packages: CargoPackage[];
  onSwitchToContainerPlanner?: () => void;
}

export function FreightCalculatorSeaPanel({
  packages,
  onSwitchToContainerPlanner,
}: FreightCalculatorSeaPanelProps) {
  const { freightCalculator } = useToolkitServices();
  const [lclRatePerWm, setLclRatePerWm] = useState<number>(35);
  const [cfsFeePerWm, setCfsFeePerWm] = useState<number>(22);
  const [thcFeePerWm, setThcFeePerWm] = useState<number>(18);
  const [docFee, setDocFee] = useState<number>(45);
  const [minimumWm, setMinimumWm] = useState<number>(1);

  const result = useMemo(
    () =>
      freightCalculator.calculateSeaLcl({
        packages,
        lclRatePerWm,
        cfsFeePerWm,
        thcFeePerWm,
        docFee,
        minimumWm,
      }),
    [freightCalculator, packages, lclRatePerWm, cfsFeePerWm, thcFeePerWm, docFee, minimumWm],
  );

  const kpiItems: KpiStripItem[] = [
    {
      key: 'cbm',
      label: 'Tổng Thể Tích (CBM)',
      numericValue: result.totalVolumeCbm,
      decimals: 3,
      unit: 'm³',
      subtitle: `${result.totalPackages} kiện hàng`,
      variant: 'sea',
    },
    {
      key: 'ton',
      label: 'Tổng Trọng Lượng (Tấn)',
      numericValue: result.totalGrossWeightTon,
      decimals: 3,
      unit: 'MT',
      subtitle: `${result.totalGrossWeightKg.toFixed(1)} kg (1 MT = 1,000 kg)`,
    },
    {
      key: 'wm',
      label: 'Revenue Ton (Tính Cước W/M)',
      numericValue: result.billableWm,
      decimals: 3,
      unit: 'W/M',
      subtitle:
        result.billingBasis === 'volume'
          ? 'Áp dụng theo Thể tích (CBM ≥ Tấn)'
          : 'Áp dụng theo Trọng lượng (Tấn > CBM)',
      variant: 'sea',
    },
    {
      key: 'cost',
      label: 'Ước Tính Tổng Chi Phí LCL',
      numericValue: result.estimatedTotalCost,
      decimals: 2,
      unit: 'USD',
      subtitle: `O/F: $${result.estimatedFreightCost.toFixed(2)} + Local: $${result.estimatedLocalCharges.toFixed(2)}`,
      variant: 'sea',
    },
  ];

  const handleCopySummary = async () => {
    const lines = [
      `[SEA LCL CALCULATION - W/M 1:1000]`,
      `- Số kiện: ${result.totalPackages} pcs`,
      `- Tổng thể tích: ${result.totalVolumeCbm.toFixed(3)} CBM`,
      `- Tổng trọng lượng: ${result.totalGrossWeightKg.toFixed(1)} kg (${result.totalGrossWeightTon.toFixed(3)} MT)`,
      `- Revenue Ton (Billable W/M): ${result.billableWm.toFixed(3)} RT (${result.billingBasis === 'volume' ? 'By Volume' : 'By Weight'})`,
      `- Cước biển LCL (${result.billableWm.toFixed(2)} × $${lclRatePerWm}): $${result.estimatedFreightCost.toFixed(2)}`,
      `- Local Charges (CFS/THC/Doc): $${result.estimatedLocalCharges.toFixed(2)}`,
      `- TỔNG ƯỚC TÍNH: $${result.estimatedTotalCost.toFixed(2)} USD`,
      `- Gợi ý container nếu đi FCL: ${result.recommendedContainerCode}`,
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    message.success('Đã copy tóm tắt cước Sea LCL vào clipboard!');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <FreightCalculatorKpiStrip items={kpiItems} />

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
          title="Đơn Giá Cước Biển Hàng Lẻ (LCL) & Local Charges"
          extra={
            <Button icon={<CopyOutlined />} size="small" onClick={handleCopySummary}>
              Copy Báo Giá
            </Button>
          }
          data-gsap-stagger
        >
          <Form layout="vertical" size="small">
            <Row gutter={12}>
              <Col span={12}>
                <Form.Item label="Cước biển LCL / RT (USD per W/M)">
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
              <Col span={12}>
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
              <Col span={8}>
                <Form.Item label="Phí CFS (USD / W/M)">
                  <InputNumber
                    min={0}
                    step={2}
                    value={cfsFeePerWm}
                    onChange={(v) => setCfsFeePerWm(v ?? 0)}
                    prefix="$"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Phí THC (USD / W/M)">
                  <InputNumber
                    min={0}
                    step={2}
                    value={thcFeePerWm}
                    onChange={(v) => setThcFeePerWm(v ?? 0)}
                    prefix="$"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Phí B/L / Doc (USD / lô)">
                  <InputNumber
                    min={0}
                    step={5}
                    value={docFee}
                    onChange={(v) => setDocFee(v ?? 0)}
                    prefix="$"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Divider style={{ margin: '8px 0 12px' }} />
            <Typography.Text type="secondary" style={{ fontSize: 12.5 }}>
              Nguyên tắc W/M (Weight or Measurement): <strong>1 CBM = 1,000 kg</strong>. Hãng tàu/Consolidator thu theo giá trị lớn hơn giữa Tổng CBM và Tổng Tấn (tối thiểu {minimumWm} W/M).
            </Typography.Text>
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
              Mẹo nghiệp vụ: Hàng có tỷ trọng &gt; <strong>1,000 kg/m³</strong> (hàng nặng như thép, gạch, hóa chất) khi đi LCL sẽ bị tính cước theo tấn (Weight Ton). Với hàng &gt; 14 CBM, luôn kiểm tra báo giá FCL 20&apos;DC để so sánh tổng chi phí.
            </Typography.Text>
          </div>
        </Card>
      </div>
    </div>
  );
}
