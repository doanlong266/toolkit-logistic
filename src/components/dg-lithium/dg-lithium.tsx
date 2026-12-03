import { Alert, Card, Col, Descriptions, Form, InputNumber, Row, Segmented, Select, Space, Tag } from 'antd';
import { useMemo, useState } from 'react';
import { useGsapSectionReveal } from '../../core/animations/use-gsap-entrance';
import type { TransportMode } from '../../core/contracts/freight.contract';
import type { LithiumUnCode } from '../../core/contracts/operations.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';
import './dg-lithium.css';

const UN_OPTIONS: Array<{ value: LithiumUnCode; label: string }> = [
  { value: 'UN3480', label: 'UN3480 — Pin Li-ion đóng rời (PI 965)' },
  { value: 'UN3481-PI966', label: 'UN3481 — Pin Li-ion đóng kèm thiết bị (PI 966)' },
  { value: 'UN3481-PI967', label: 'UN3481 — Pin Li-ion lắp sẵn trong thiết bị (PI 967)' },
  { value: 'UN3090', label: 'UN3090 — Pin Lithium Metal đóng rời (PI 968)' },
  { value: 'UN3091-PI969', label: 'UN3091 — Pin Lithium Metal đóng kèm thiết bị (PI 969)' },
  { value: 'UN3091-PI970', label: 'UN3091 — Pin Lithium Metal lắp sẵn trong thiết bị (PI 970)' },
];

export function DgLithium() {
  const { lithiumDgChecker } = useToolkitServices();
  const [mode, setMode] = useState<TransportMode>('air');
  const [unCode, setUnCode] = useState<LithiumUnCode>('UN3481-PI967');
  const [whBattery, setWhBattery] = useState<number>(65);
  const [whCell, setWhCell] = useState<number>(15);
  const [gBattery, setGBattery] = useState<number>(1.5);
  const [gCell, setGCell] = useState<number>(0.8);
  const [netPkgKg, setNetPkgKg] = useState<number>(4.2);

  const isLiIon = unCode.startsWith('UN348');
  const sectionRef = useGsapSectionReveal(`dg-${mode}-${unCode}`);

  const result = useMemo(
    () =>
      lithiumDgChecker.evaluate({
        mode,
        unCode,
        wattHoursPerBattery: whBattery,
        wattHoursPerCell: whCell,
        lithiumGramsPerBattery: gBattery,
        lithiumGramsPerCell: gCell,
        netBatteryWeightPerPkgKg: netPkgKg,
      }),
    [lithiumDgChecker, mode, unCode, whBattery, whCell, gBattery, gCell, netPkgKg],
  );

  return (
    <div ref={sectionRef} className="dg-lithium">
      <div className="dg-lithium__grid">
        <Card size="small" title="Thông Số Pin Lithium / Hàng Hóa" data-gsap-stagger>
          <Form layout="vertical" size="small">
            <Form.Item label="Phương thức vận chuyển">
              <Segmented<TransportMode>
                block
                value={mode}
                onChange={setMode}
                options={[
                  { label: 'Hàng Không (IATA DGR)', value: 'air' },
                  { label: 'Đường Biển (IMDG Code)', value: 'sea' },
                ]}
              />
            </Form.Item>

            <Form.Item label="Phân loại UN & Quy cách đóng gói">
              <Select<LithiumUnCode>
                value={unCode}
                onChange={setUnCode}
                options={UN_OPTIONS}
              />
            </Form.Item>

            <Row gutter={12}>
              {isLiIon ? (
                <>
                  <Col xs={24} sm={12}>
                    <Form.Item label="Công suất pin (Wh / battery)">
                      <InputNumber
                        min={0.1}
                        step={5}
                        value={whBattery}
                        onChange={(v) => setWhBattery(v ?? 0)}
                        suffix="Wh"
                        style={{ width: '100%' }}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item label="Công suất cell đơn (Wh / cell)">
                      <InputNumber
                        min={0.1}
                        step={1}
                        value={whCell}
                        onChange={(v) => setWhCell(v ?? 0)}
                        suffix="Wh"
                        style={{ width: '100%' }}
                      />
                    </Form.Item>
                  </Col>
                </>
              ) : (
                <>
                  <Col xs={24} sm={12}>
                    <Form.Item label="Hàm lượng Lithium (g / battery)">
                      <InputNumber
                        min={0.05}
                        step={0.2}
                        value={gBattery}
                        onChange={(v) => setGBattery(v ?? 0)}
                        suffix="g"
                        style={{ width: '100%' }}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item label="Hàm lượng Lithium (g / cell)">
                      <InputNumber
                        min={0.05}
                        step={0.1}
                        value={gCell}
                        onChange={(v) => setGCell(v ?? 0)}
                        suffix="g"
                        style={{ width: '100%' }}
                      />
                    </Form.Item>
                  </Col>
                </>
              )}

              <Col span={24}>
                <Form.Item label="Khối lượng tịnh riêng phần PIN trong 1 kiện (Net Weight kg/pkg)">
                  <InputNumber
                    min={0.1}
                    step={0.5}
                    value={netPkgKg}
                    onChange={(v) => setNetPkgKg(v ?? 0)}
                    suffix="kg"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Card>

        <Card
          size="small"
          title={`Kết Quả Phân Loại: ${result.unNumber} (${result.packingInstruction})`}
          extra={
            <Tag color={result.requiresDgd ? 'red' : 'green'}>
              {result.requiresDgd ? 'Cần Khai Báo DGD' : 'Miễn Trừ DGD'}
            </Tag>
          }
          data-gsap-stagger
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Descriptions bordered column={1} size="small" styles={{ label: { width: 190, fontWeight: 600 } }}>
              <Descriptions.Item label="Phân nhóm quy chuẩn">
                <strong>{result.section}</strong>
              </Descriptions.Item>
              {mode === 'air' && (
                <Descriptions.Item label="Loại tàu bay được phép">
                  {result.airCargoOnly ? (
                    <Tag color="red">CHỈ BAY FREIGHTER (CAO — Cấm PAX)</Tag>
                  ) : (
                    <Tag color="green">Đi được máy bay chở khách (PAX) & CAO</Tag>
                  )}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Giới hạn Net PIN / kiện">
                {result.maxNetWeightPerPkgKg !== null
                  ? `Tối đa ${result.maxNetWeightPerPkgKg} kg / kiện`
                  : 'Theo quy định Class 9 UN Packaging'}
              </Descriptions.Item>
              <Descriptions.Item label="Nhãn dán bắt buộc">
                <Space wrap size={[4, 4]}>
                  {result.requiredLabels.map((lbl) => (
                    <Tag key={lbl} color="orange">
                      {lbl}
                    </Tag>
                  ))}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Chứng từ cần chuẩn bị">
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {result.requiredDocuments.map((doc) => (
                    <li key={doc}>{doc}</li>
                  ))}
                </ul>
              </Descriptions.Item>
            </Descriptions>

            {result.advisories.map((adv, idx) => (
              <Alert
                key={idx}
                type={result.requiresDgd ? 'warning' : 'info'}
                showIcon
                message={adv}
              />
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
