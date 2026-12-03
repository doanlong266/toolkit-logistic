import { Card, Form, InputNumber, Select, Typography } from 'antd';
import { useState } from 'react';
import { useGsapSectionReveal } from '../../core/animations/use-gsap-entrance';
import type { LengthUnit, WeightUnit } from '../../core/contracts/freight.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';
import './unit-converter.css';

export function UnitConverter() {
  const { unitConverter } = useToolkitServices();
  const [lengthVal, setLengthVal] = useState<number>(100);
  const [lengthUnit, setLengthUnit] = useState<LengthUnit>('cm');

  const [weightVal, setWeightVal] = useState<number>(50);
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg');

  const [cbmVal, setCbmVal] = useState<number>(1);
  const sectionRef = useGsapSectionReveal('unit-converter');

  const cm = unitConverter.toCentimeters(lengthVal, lengthUnit);
  const inches = cm / 2.54;
  const feet = cm / 30.48;
  const meters = cm / 100;

  const kg = unitConverter.toKilograms(weightVal, weightUnit);
  const lbs = kg / 0.45359237;
  const tons = kg / 1000;

  const cft = cbmVal * 35.3147;
  const airEquiv6000 = unitConverter.roundToHalfKg(cbmVal * 166.6667);
  const airEquiv5000 = unitConverter.roundToHalfKg(cbmVal * 200);

  return (
    <div ref={sectionRef} className="unit-converter">
      <Card size="small" title="Quy Đổi Chiều Dài (Length)" data-gsap-stagger>
        <Form layout="vertical" size="small">
          <Form.Item label="Giá trị đầu vào">
            <InputNumber
              min={0}
              value={lengthVal}
              onChange={(v) => setLengthVal(v ?? 0)}
              style={{ width: '65%', marginRight: 8 }}
            />
            <Select<LengthUnit>
              value={lengthUnit}
              onChange={setLengthUnit}
              style={{ width: '32%' }}
              options={[
                { value: 'cm', label: 'cm' },
                { value: 'm', label: 'm' },
                { value: 'inch', label: 'inch' },
              ]}
            />
          </Form.Item>
        </Form>

        <div className="unit-converter__result-pill">
          <span>Centimet (cm)</span>
          <strong>{cm.toFixed(2)} cm</strong>
        </div>
        <div className="unit-converter__result-pill">
          <span>Mét (m)</span>
          <strong>{meters.toFixed(4)} m</strong>
        </div>
        <div className="unit-converter__result-pill">
          <span>Inch (in)</span>
          <strong>{inches.toFixed(2)} in</strong>
        </div>
        <div className="unit-converter__result-pill">
          <span>Feet (ft)</span>
          <strong>{feet.toFixed(3)} ft</strong>
        </div>
      </Card>

      <Card size="small" title="Quy Đổi Trọng Lượng (Weight)" data-gsap-stagger>
        <Form layout="vertical" size="small">
          <Form.Item label="Giá trị đầu vào">
            <InputNumber
              min={0}
              value={weightVal}
              onChange={(v) => setWeightVal(v ?? 0)}
              style={{ width: '65%', marginRight: 8 }}
            />
            <Select<WeightUnit>
              value={weightUnit}
              onChange={setWeightUnit}
              style={{ width: '32%' }}
              options={[
                { value: 'kg', label: 'kg' },
                { value: 'lbs', label: 'lbs' },
              ]}
            />
          </Form.Item>
        </Form>

        <div className="unit-converter__result-pill">
          <span>Kilogram (kg)</span>
          <strong>{kg.toFixed(2)} kg</strong>
        </div>
        <div className="unit-converter__result-pill">
          <span>Pound (lbs)</span>
          <strong>{lbs.toFixed(2)} lbs</strong>
        </div>
        <div className="unit-converter__result-pill">
          <span>Tấn (Metric Ton)</span>
          <strong>{tons.toFixed(4)} MT</strong>
        </div>
        <div className="unit-converter__result-pill">
          <span>Làm tròn IATA Air (0.5 kg)</span>
          <strong>{unitConverter.roundToHalfKg(kg).toFixed(1)} kg</strong>
        </div>
      </Card>

      <Card size="small" title="Quy Đổi Thể Tích & Hệ Số Air/Sea" data-gsap-stagger>
        <Form layout="vertical" size="small">
          <Form.Item label="Thể tích (CBM / m³)">
            <InputNumber
              min={0}
              step={0.1}
              value={cbmVal}
              onChange={(v) => setCbmVal(v ?? 0)}
              style={{ width: '100%' }}
            />
          </Form.Item>
        </Form>

        <div className="unit-converter__result-pill">
          <span>Cubic Feet (CFT)</span>
          <strong>{cft.toFixed(2)} ft³</strong>
        </div>
        <div className="unit-converter__result-pill">
          <span>Quy đổi Sea LCL (1:1000)</span>
          <strong>{cbmVal.toFixed(3)} W/M ({(cbmVal * 1000).toFixed(0)} kg)</strong>
        </div>
        <div className="unit-converter__result-pill">
          <span>Quy đổi Air IATA (1:6000)</span>
          <strong>{airEquiv6000.toFixed(1)} kg CW</strong>
        </div>
        <div className="unit-converter__result-pill">
          <span>Quy đổi Express (1:5000)</span>
          <strong>{airEquiv5000.toFixed(1)} kg CW</strong>
        </div>
        <Typography.Text type="secondary" style={{ display: 'block', marginTop: 10, fontSize: 12 }}>
          Mẹo nhanh: 1 CBM đường biển tương ứng 1,000 kg; 1 CBM đường hàng không tương ứng 166.67 kg (IATA) hoặc 200 kg (Express).
        </Typography.Text>
      </Card>
    </div>
  );
}
