import {
  CopyOutlined,
  DeleteOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Form,
  Input,
  InputNumber,
  message,
  Row,
  Segmented,
  Tag,
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useGsapSectionReveal } from '../../core/animations/use-gsap-entrance';
import type { TransportMode } from '../../core/contracts/freight.contract';
import type { OpsShipmentMilestone } from '../../core/contracts/operations.contract';
import './ops-tracker.css';

const STORAGE_KEY = 'logikit-vn-ops-shipments-v1';

const DEFAULT_SHIPMENTS: OpsShipmentMilestone[] = [
  {
    id: 'ops-1',
    bookingOrBl: 'COSU6391827361',
    mode: 'sea',
    route: 'VNSGN (Cát Lái) → USLAX',
    etd: dayjs().add(4, 'day').format('YYYY-MM-DD'),
    siCutoff: dayjs().add(1, 'day').format('YYYY-MM-DD'),
    vgmCutoff: dayjs().add(2, 'day').format('YYYY-MM-DD'),
    cyOrAirCutoff: dayjs().add(3, 'day').format('YYYY-MM-DD'),
    eta: dayjs().add(22, 'day').format('YYYY-MM-DD'),
    freeDays: 5,
    notes: 'Cont 40HC hàng may mặc — Nhớ khai ISF 48h trước ETD',
  },
];

function renderDeadlineBadge(dateStr: string) {
  const diff = dayjs(dateStr).startOf('day').diff(dayjs().startOf('day'), 'day');
  if (diff < 0) {
    return <Tag color="red">Quá hạn {Math.abs(diff)} ngày</Tag>;
  }
  if (diff === 0) {
    return <Tag color="volcano">Hôm nay!</Tag>;
  }
  if (diff <= 2) {
    return <Tag color="orange">Còn {diff} ngày</Tag>;
  }
  return <Tag color="blue">Còn {diff} ngày</Tag>;
}

export function OpsTracker() {
  const [shipments, setShipments] = useState<OpsShipmentMilestone[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as OpsShipmentMilestone[]) : DEFAULT_SHIPMENTS;
    } catch {
      return DEFAULT_SHIPMENTS;
    }
  });

  const [bookingOrBl, setBookingOrBl] = useState('');
  const [mode, setMode] = useState<TransportMode>('sea');
  const [route, setRoute] = useState('VNSGN → SGSIN');
  const [siCutoff, setSiCutoff] = useState(dayjs().add(1, 'day').format('YYYY-MM-DD'));
  const [vgmCutoff, setVgmCutoff] = useState(dayjs().add(2, 'day').format('YYYY-MM-DD'));
  const [cyOrAirCutoff, setCyOrAirCutoff] = useState(dayjs().add(2, 'day').format('YYYY-MM-DD'));
  const [etd, setEtd] = useState(dayjs().add(3, 'day').format('YYYY-MM-DD'));
  const [eta, setEta] = useState(dayjs().add(10, 'day').format('YYYY-MM-DD'));
  const [freeDays, setFreeDays] = useState<number>(5);
  const [notes, setNotes] = useState('');

  const sectionRef = useGsapSectionReveal('ops-tracker');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(shipments));
    } catch {
      // Ignore storage quota errors
    }
  }, [shipments]);

  const handleAddShipment = () => {
    if (!bookingOrBl.trim()) {
      message.warning('Vui lòng nhập Số Booking / B/L / AWB.');
      return;
    }
    const next: OpsShipmentMilestone = {
      id: `ops-${Date.now()}`,
      bookingOrBl: bookingOrBl.trim().toUpperCase(),
      mode,
      route: route.trim() || 'VNSGN → Global',
      siCutoff,
      vgmCutoff,
      cyOrAirCutoff,
      etd,
      eta,
      freeDays,
      notes: notes.trim(),
    };
    setShipments([next, ...shipments]);
    setBookingOrBl('');
    setNotes('');
    message.success('Đã thêm lịch nhắc lô hàng!');
  };

  const handleCopyReminder = async (item: OpsShipmentMilestone) => {
    const freeEnd = dayjs(item.eta).add(Math.max(0, item.freeDays - 1), 'day').format('DD/MM/YYYY');
    const lines = [
      `[NHẮC LỊCH CUT-OFF - ${item.bookingOrBl} (${item.mode.toUpperCase()})]`,
      `- Tuyến: ${item.route}`,
      `- SI Cut-off: ${dayjs(item.siCutoff).format('DD/MM/YYYY')}`,
      item.mode === 'sea' ? `- VGM Cut-off: ${dayjs(item.vgmCutoff).format('DD/MM/YYYY')}` : null,
      `- ${item.mode === 'sea' ? 'CY Cut-off' : 'Air Cut-off'}: ${dayjs(item.cyOrAirCutoff).format('DD/MM/YYYY')}`,
      `- ETD: ${dayjs(item.etd).format('DD/MM/YYYY')} | ETA: ${dayjs(item.eta).format('DD/MM/YYYY')}`,
      `- Hạn cuối Free Time (${item.freeDays} ngày từ ETA): ${freeEnd}`,
      item.notes ? `- Ghi chú: ${item.notes}` : null,
    ].filter(Boolean);
    await navigator.clipboard.writeText(lines.join('\n'));
    message.success('Đã copy lịch nhắc Cut-off vào clipboard!');
  };

  return (
    <div ref={sectionRef} className="ops-tracker">
      <Card size="small" title="Thêm Lô Hàng Theo Dõi Cut-off & Free Time (Lưu Tự Động)" data-gsap-stagger>
        <Form layout="vertical" size="small">
          <Row gutter={12}>
            <Col xs={24} sm={8} md={6}>
              <Form.Item label="Loại hình">
                <Segmented<TransportMode>
                  block
                  value={mode}
                  onChange={setMode}
                  options={[
                    { label: 'Sea (Biển)', value: 'sea' },
                    { label: 'Air (Bay)', value: 'air' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8} md={6}>
              <Form.Item label="Số Booking / B/L / AWB">
                <Input
                  value={bookingOrBl}
                  onChange={(e) => setBookingOrBl(e.target.value)}
                  placeholder="VD: ONEYSGN..."
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8} md={6}>
              <Form.Item label="Tuyến (POL → POD)">
                <Input value={route} onChange={(e) => setRoute(e.target.value)} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8} md={6}>
              <Form.Item label="Free Time tại đích (Ngày)">
                <InputNumber
                  min={0}
                  max={45}
                  value={freeDays}
                  onChange={(v) => setFreeDays(v ?? 5)}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>

            <Col xs={12} sm={8} md={4}>
              <Form.Item label="SI / AWB Cut-off">
                <DatePicker
                  style={{ width: '100%' }}
                  value={dayjs(siCutoff)}
                  onChange={(d) => d && setSiCutoff(d.format('YYYY-MM-DD'))}
                />
              </Form.Item>
            </Col>
            <Col xs={12} sm={8} md={4}>
              <Form.Item label="VGM Cut-off">
                <DatePicker
                  disabled={mode === 'air'}
                  style={{ width: '100%' }}
                  value={dayjs(vgmCutoff)}
                  onChange={(d) => d && setVgmCutoff(d.format('YYYY-MM-DD'))}
                />
              </Form.Item>
            </Col>
            <Col xs={12} sm={8} md={4}>
              <Form.Item label={mode === 'sea' ? 'CY Cut-off' : 'Air Cut-off'}>
                <DatePicker
                  style={{ width: '100%' }}
                  value={dayjs(cyOrAirCutoff)}
                  onChange={(d) => d && setCyOrAirCutoff(d.format('YYYY-MM-DD'))}
                />
              </Form.Item>
            </Col>
            <Col xs={12} sm={8} md={4}>
              <Form.Item label="ETD">
                <DatePicker
                  style={{ width: '100%' }}
                  value={dayjs(etd)}
                  onChange={(d) => d && setEtd(d.format('YYYY-MM-DD'))}
                />
              </Form.Item>
            </Col>
            <Col xs={12} sm={8} md={4}>
              <Form.Item label="ETA">
                <DatePicker
                  style={{ width: '100%' }}
                  value={dayjs(eta)}
                  onChange={(d) => d && setEta(d.format('YYYY-MM-DD'))}
                />
              </Form.Item>
            </Col>
            <Col xs={12} sm={8} md={4} style={{ display: 'flex', alignItems: 'flex-end' }}>
              <Form.Item style={{ width: '100%' }}>
                <Button type="primary" block icon={<PlusOutlined />} onClick={handleAddShipment}>
                  Thêm Lô
                </Button>
              </Form.Item>
            </Col>
          </Row>

          <Input
            size="small"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ghi chú nhắc việc (VD: Kiểm hóa, xin C/O Form E, lấy D/O...)"
          />
        </Form>
      </Card>

      {shipments.length === 0 ? (
        <Card size="small">
          <Empty description="Chưa có lô hàng nào đang theo dõi." />
        </Card>
      ) : (
        <div className="ops-tracker__list">
          {shipments.map((item) => {
            const freeEnd = dayjs(item.eta).add(Math.max(0, item.freeDays - 1), 'day');
            return (
              <Card
                key={item.id}
                size="small"
                className="ops-tracker__card"
                title={
                  <span>
                    <Tag color={item.mode === 'sea' ? 'cyan' : 'blue'}>
                      {item.mode.toUpperCase()}
                    </Tag>
                    <strong>{item.bookingOrBl}</strong>
                  </span>
                }
                extra={
                  <div style={{ display: 'flex', gap: 4 }}>
                    <Button
                      size="small"
                      type="text"
                      icon={<CopyOutlined />}
                      onClick={() => handleCopyReminder(item)}
                    />
                    <Button
                      size="small"
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => setShipments(shipments.filter((s) => s.id !== item.id))}
                    />
                  </div>
                }
                data-gsap-stagger
              >
                <Typography.Text strong style={{ display: 'block', marginBottom: 8 }}>
                  {item.route}
                </Typography.Text>

                <div className="ops-tracker__milestone-row">
                  <span>SI / AWB Cut-off ({dayjs(item.siCutoff).format('DD/MM')}):</span>
                  {renderDeadlineBadge(item.siCutoff)}
                </div>
                {item.mode === 'sea' && (
                  <div className="ops-tracker__milestone-row">
                    <span>VGM Cut-off ({dayjs(item.vgmCutoff).format('DD/MM')}):</span>
                    {renderDeadlineBadge(item.vgmCutoff)}
                  </div>
                )}
                <div className="ops-tracker__milestone-row">
                  <span>
                    {item.mode === 'sea' ? 'CY Cut-off' : 'Air Cut-off'} (
                    {dayjs(item.cyOrAirCutoff).format('DD/MM')}):
                  </span>
                  {renderDeadlineBadge(item.cyOrAirCutoff)}
                </div>
                <div className="ops-tracker__milestone-row">
                  <span>ETD / ETA:</span>
                  <strong>
                    {dayjs(item.etd).format('DD/MM')} → {dayjs(item.eta).format('DD/MM')}
                  </strong>
                </div>
                <div className="ops-tracker__milestone-row">
                  <span>Hạn Free Time ({item.freeDays} ngày):</span>
                  <span>
                    {freeEnd.format('DD/MM/YYYY')} {renderDeadlineBadge(freeEnd.format('YYYY-MM-DD'))}
                  </span>
                </div>

                {item.notes && (
                  <Typography.Paragraph
                    type="secondary"
                    style={{ margin: '8px 0 0', fontSize: 12.5 }}
                  >
                    {item.notes}
                  </Typography.Paragraph>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
