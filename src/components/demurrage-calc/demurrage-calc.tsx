import {
  Card,
  Col,
  DatePicker,
  Form,
  InputNumber,
  Row,
  Segmented,
  Select,
  Statistic,
  Switch,
} from 'antd';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { useGsapSectionReveal } from '../../core/animations/use-gsap-entrance';
import type {
  DemurrageChargeType,
  DemurrageTier,
} from '../../core/contracts/demurrage.contract';
import type { TransportMode } from '../../core/contracts/freight.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';
import type { CurrencyCode, VatRate } from '../../core/services/currency-tax.service';
import { DemurrageCalcTierBreakdown } from './demurrage-calc__tier-breakdown';
import './demurrage-calc.css';

const DEFAULT_SEA_TIERS: DemurrageTier[] = [
  { id: 's1', fromDay: 1, toDay: 4, ratePerDay: 35 },
  { id: 's2', fromDay: 5, toDay: 9, ratePerDay: 65 },
  { id: 's3', fromDay: 10, toDay: null, ratePerDay: 95 },
];

const DEFAULT_AIR_TIERS: DemurrageTier[] = [
  { id: 'a1', fromDay: 1, toDay: 5, ratePerDay: 2200 },
  { id: 'a2', fromDay: 6, toDay: null, ratePerDay: 3500 },
];

export function DemurrageCalc() {
  const { demurrageCalculator } = useToolkitServices();
  const [mode, setMode] = useState<TransportMode>('sea');
  const [chargeType, setChargeType] = useState<DemurrageChargeType>('demurrage');
  const [startDate, setStartDate] = useState<string>(dayjs().subtract(9, 'day').format('YYYY-MM-DD'));
  const [endDate, setEndDate] = useState<string>(dayjs().format('YYYY-MM-DD'));
  const [freeDays, setFreeDays] = useState<number>(5);
  const [excludeWeekends, setExcludeWeekends] = useState<boolean>(false);
  const [quantity, setQuantity] = useState<number>(2);
  const [chargeableWeightKg, setChargeableWeightKg] = useState<number>(450);
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [exchangeRateVnd, setExchangeRateVnd] = useState<number>(25450);
  const [vatRate, setVatRate] = useState<VatRate>(8);
  const [tiers, setTiers] = useState<DemurrageTier[]>(DEFAULT_SEA_TIERS);

  const sectionRef = useGsapSectionReveal(`dem-${mode}`);

  const handleModeChange = (nextMode: TransportMode) => {
    setMode(nextMode);
    if (nextMode === 'air') {
      setChargeType('air-storage');
      setFreeDays(2);
      setCurrency('VND');
      setVatRate(8);
      setTiers(DEFAULT_AIR_TIERS);
    } else {
      setChargeType('demurrage');
      setFreeDays(5);
      setCurrency('USD');
      setVatRate(8);
      setTiers(DEFAULT_SEA_TIERS);
    }
  };

  const result = useMemo(
    () =>
      demurrageCalculator.calculate({
        mode,
        chargeType,
        startDate,
        endDate,
        freeDays,
        excludeWeekendsInFreeTime: excludeWeekends,
        quantity,
        chargeableWeightKg,
        currency,
        exchangeRateVnd,
        vatRate,
        tiers,
      }),
    [
      demurrageCalculator,
      mode,
      chargeType,
      startDate,
      endDate,
      freeDays,
      excludeWeekends,
      quantity,
      chargeableWeightKg,
      currency,
      exchangeRateVnd,
      vatRate,
      tiers,
    ],
  );

  const formattedBeforeVat =
    currency === 'VND'
      ? `${Math.round(result.totalAmount).toLocaleString('en-US')} ₫`
      : `$${result.totalAmount.toFixed(2)}`;

  const formattedAfterVatVnd = `${Math.round(result.totalAfterVatVnd).toLocaleString('en-US')} ₫`;

  return (
    <div ref={sectionRef} className="demurrage-calc">
      <div className="demurrage-calc__summary-banner">
        <div className="demurrage-calc__stat-box" data-gsap-stagger>
          <Statistic title="Tổng số ngày lưu (Inclusive)" value={result.totalCalendarDays} suffix="ngày" />
        </div>
        <div className="demurrage-calc__stat-box" data-gsap-stagger>
          <Statistic
            title="Quá hạn / Free Time"
            value={`${result.chargeableDays} / ${result.effectiveFreeDays}`}
            suffix="ngày"
            valueStyle={{ color: result.chargeableDays > 0 ? '#d97706' : '#16a34a' }}
          />
        </div>
        <div className="demurrage-calc__stat-box" data-gsap-stagger>
          <Statistic title="Tổng Trước VAT" value={formattedBeforeVat} />
        </div>
        <div
          className={`demurrage-calc__stat-box ${
            result.totalAfterVatVnd > 0 ? 'demurrage-calc__stat-box--alert' : ''
          }`}
          data-gsap-stagger
        >
          <Statistic
            title={`Tổng Sau VAT (${vatRate}%)`}
            value={formattedAfterVatVnd}
            valueStyle={{ color: result.totalAfterVatVnd > 0 ? '#dc2626' : '#16a34a' }}
          />
        </div>
      </div>

      <div className="demurrage-calc__grid">
        <Card size="small" title="Thông Tin Lô Hàng, Tiền Tệ & VAT" data-gsap-stagger>
          <Form layout="vertical" size="small">
            <Form.Item label="Loại hình vận tải">
              <Segmented<TransportMode>
                block
                value={mode}
                onChange={handleModeChange}
                options={[
                  { label: 'Hàng Hải (DEM / DET Container)', value: 'sea' },
                  { label: 'Hàng Không (Lưu Kho Sân Bay)', value: 'air' },
                ]}
              />
            </Form.Item>

            <Row gutter={12}>
              <Col xs={24} sm={12}>
                <Form.Item label="Loại phí">
                  <Select<DemurrageChargeType>
                    value={chargeType}
                    onChange={setChargeType}
                    options={
                      mode === 'sea'
                        ? [
                            { value: 'demurrage', label: 'DEM (Lưu bãi cảng)' },
                            { value: 'detention', label: 'DET (Lưu vỏ container)' },
                            { value: 'combined', label: 'Combined DEM/DET' },
                          ]
                        : [{ value: 'air-storage', label: 'Phí lưu kho TCS / SCSC / NCTS' }]
                    }
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item label="Tiền tệ biểu phí">
                  <Select<CurrencyCode>
                    value={currency}
                    onChange={setCurrency}
                    options={[
                      { value: 'USD', label: 'USD ($)' },
                      { value: 'VND', label: 'VND (₫)' },
                    ]}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12}>
                <Form.Item label="Tỷ giá USD → VND">
                  <InputNumber
                    min={1000}
                    step={50}
                    disabled={currency === 'VND'}
                    value={exchangeRateVnd}
                    onChange={(v) => setExchangeRateVnd(v ?? 25450)}
                    formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(val) => Number(val?.replace(/,/g, '') ?? 25450)}
                    suffix="₫"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item label="Thuế VAT áp dụng">
                  <Select<VatRate>
                    value={vatRate}
                    onChange={setVatRate}
                    options={[
                      { value: 0, label: '0% (Không VAT)' },
                      { value: 8, label: '8% VAT' },
                      { value: 10, label: '10% VAT' },
                    ]}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12}>
                <Form.Item label={mode === 'sea' ? 'Ngày tàu cập / Cấp rỗng' : 'Ngày hàng về kho (ATA)'}>
                  <DatePicker
                    style={{ width: '100%' }}
                    value={dayjs(startDate)}
                    onChange={(d) => d && setStartDate(d.format('YYYY-MM-DD'))}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item label={mode === 'sea' ? 'Ngày lấy hàng / Trả rỗng' : 'Ngày lấy hàng khỏi kho'}>
                  <DatePicker
                    style={{ width: '100%' }}
                    value={dayjs(endDate)}
                    onChange={(d) => d && setEndDate(d.format('YYYY-MM-DD'))}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12}>
                <Form.Item label="Số ngày miễn phí (Free Time)">
                  <InputNumber
                    min={0}
                    max={60}
                    value={freeDays}
                    onChange={(v) => setFreeDays(v ?? 0)}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                {mode === 'sea' ? (
                  <Form.Item label="Số lượng Container">
                    <InputNumber
                      min={1}
                      value={quantity}
                      onChange={(v) => setQuantity(v ?? 1)}
                      style={{ width: '100%' }}
                    />
                  </Form.Item>
                ) : (
                  <Form.Item label="Trọng lượng tính phí (kg CW)">
                    <InputNumber
                      min={1}
                      value={chargeableWeightKg}
                      onChange={(v) => setChargeableWeightKg(v ?? 1)}
                      style={{ width: '100%' }}
                    />
                  </Form.Item>
                )}
              </Col>
            </Row>

            <Form.Item label="Không tính Thứ 7 & Chủ Nhật trong thời gian Free Time (Working Days)">
              <Switch checked={excludeWeekends} onChange={setExcludeWeekends} />
            </Form.Item>
          </Form>
        </Card>

        <DemurrageCalcTierBreakdown
          tiers={tiers}
          currency={currency}
          result={result}
          onChangeTiers={setTiers}
        />
      </div>
    </div>
  );
}
