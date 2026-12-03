import { useGsapCounter } from '../../core/animations/use-gsap-entrance';

export interface KpiStripItem {
  key: string;
  label: string;
  numericValue: number;
  decimals?: number;
  unit: string;
  subtitle: string;
  variant?: 'default' | 'air' | 'sea';
}

export interface FreightCalculatorKpiStripProps {
  items: KpiStripItem[];
}

function KpiCard({ item }: { item: KpiStripItem }) {
  const animated = useGsapCounter(item.numericValue);
  const modifierClass =
    item.variant === 'air'
      ? 'freight-calculator__kpi-card--highlight'
      : item.variant === 'sea'
        ? 'freight-calculator__kpi-card--sea'
        : '';

  return (
    <div className={`freight-calculator__kpi-card ${modifierClass}`} data-gsap-stagger>
      <div className="freight-calculator__kpi-label">{item.label}</div>
      <div className="freight-calculator__kpi-value">
        {animated.toLocaleString('en-US', {
          minimumFractionDigits: item.decimals ?? 1,
          maximumFractionDigits: item.decimals ?? 1,
        })}{' '}
        <span style={{ fontSize: 15, fontWeight: 600, color: '#475569' }}>{item.unit}</span>
      </div>
      <div className="freight-calculator__kpi-sub">{item.subtitle}</div>
    </div>
  );
}

export function FreightCalculatorKpiStrip({ items }: FreightCalculatorKpiStripProps) {
  return (
    <div className="freight-calculator__kpi-strip">
      {items.map((item) => (
        <KpiCard key={item.key} item={item} />
      ))}
    </div>
  );
}
