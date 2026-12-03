import { CheckCircleOutlined, WarningOutlined } from '@ant-design/icons';
import { Alert, Card, Col, Progress, Row, Statistic, Table, Tag, Typography } from 'antd';
import type { ContainerPlanResult } from '../../core/contracts/container.contract';

export interface ContainerPlannerVisualizerProps {
  plan: ContainerPlanResult;
  recommendedCode?: string;
}

export function ContainerPlannerVisualizer({
  plan,
  recommendedCode,
}: ContainerPlannerVisualizerProps) {
  const { container } = plan;
  const clampedVol = Math.min(100, Math.round(plan.volumeUtilizationPct));
  const clampedWt = Math.min(100, Math.round(plan.weightUtilizationPct));

  const statusTag =
    plan.fitStatus === 'optimal' ? (
      <Tag color="green" icon={<CheckCircleOutlined />}>
        Đóng hàng tối ưu ({plan.estimatedContainersNeeded} cont)
      </Tag>
    ) : plan.fitStatus === 'tight' ? (
      <Tag color="gold" icon={<WarningOutlined />}>
        Khít tải (&gt;90%) — Cần xếp khéo
      </Tag>
    ) : (
      <Tag color="red" icon={<WarningOutlined />}>
        Vượt tải 1 cont — Cần {plan.estimatedContainersNeeded} cont
      </Tag>
    );

  return (
    <Card
      size="small"
      title={`Mô Phỏng Xếp Hàng: ${container.name}`}
      extra={statusTag}
      data-gsap-stagger
    >
      <div className="container-planner__meter-block">
        {recommendedCode === container.code && (
          <Alert
            type="info"
            showIcon
            message={`Đây là loại container tối ưu nhất được hệ thống gợi ý cho lô hàng hiện tại (${plan.totalCargoCbm.toFixed(2)} CBM / ${plan.totalCargoWeightKg.toFixed(0)} kg).`}
          />
        )}

        <div className="container-planner__visual-box">
          <div
            className={`container-planner__visual-fill ${
              plan.isOvervolume ? 'container-planner__visual-fill--exceeded' : ''
            }`}
            style={{ width: `${clampedVol}%` }}
          />
          <span className="container-planner__visual-label">
            Thể tích thực tế: {plan.totalCargoCbm.toFixed(2)} / {container.practicalCapacityCbm} CBM (
            {plan.volumeUtilizationPct.toFixed(1)}%)
          </span>
        </div>

        <Row gutter={[16, 10]}>
          <Col xs={24} sm={12}>
            <div style={{ marginBottom: 4, fontSize: 12.5, color: '#475569' }}>
              Tỷ lệ lấp đầy Thể tích (Practical {container.practicalCapacityCbm} CBM)
            </div>
            <Progress
              percent={clampedVol}
              status={plan.isOvervolume ? 'exception' : 'active'}
              strokeColor={plan.isOvervolume ? '#dc2626' : '#0891b2'}
            />
          </Col>
          <Col xs={24} sm={12}>
            <div style={{ marginBottom: 4, fontSize: 12.5, color: '#475569' }}>
              Tỷ lệ Tải trọng (Max Payload {(container.maxPayloadKg / 1000).toFixed(1)} Tấn)
            </div>
            <Progress
              percent={clampedWt}
              status={plan.isOverweight ? 'exception' : 'active'}
              strokeColor={plan.isOverweight ? '#dc2626' : '#2563eb'}
            />
          </Col>
        </Row>

        <Row gutter={[12, 12]}>
          <Col xs={12} sm={8}>
            <Statistic
              title="Kích thước lọt lòng"
              value={`${container.internalLengthCm}×${container.internalWidthCm}×${container.internalHeightCm}`}
              suffix="cm"
              valueStyle={{ fontSize: 15 }}
            />
          </Col>
          <Col xs={12} sm={8}>
            <Statistic
              title="Cửa Container"
              value={`${container.doorWidthCm}×${container.doorHeightCm}`}
              suffix="cm"
              valueStyle={{ fontSize: 15 }}
            />
          </Col>
          <Col xs={24} sm={8}>
            <Statistic
              title="Giới hạn chính"
              value={
                plan.limitingFactor === 'volume'
                  ? 'Thể tích (Hết chỗ)'
                  : plan.limitingFactor === 'weight'
                    ? 'Trọng tải (Nặng)'
                    : 'Cân bằng'
              }
              valueStyle={{ fontSize: 15 }}
            />
          </Col>
        </Row>

        <Typography.Text type="secondary" style={{ fontSize: 12.5 }}>
          {container.notes}
        </Typography.Text>

        <Table
          size="small"
          pagination={false}
          rowKey="packageId"
          dataSource={plan.itemFits}
          columns={[
            { title: 'Loại kiện', dataIndex: 'label' },
            {
              title: 'SL cần xếp',
              dataIndex: 'requestedQty',
              align: 'right',
            },
            {
              title: 'Xếp tối đa / 1 cont',
              dataIndex: 'maxFitPerContainer',
              align: 'right',
              render: (v: number) => <Tag color="blue">{v} kiện</Tag>,
            },
            {
              title: 'Cách xếp tối ưu (6 hướng)',
              dataIndex: 'bestOrientationLabel',
            },
          ]}
        />
      </div>
    </Card>
  );
}
