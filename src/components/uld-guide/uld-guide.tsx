import { Alert, Card, Input, Segmented, Space } from 'antd';
import { useMemo, useState } from 'react';
import { useGsapSectionReveal } from '../../core/animations/use-gsap-entrance';
import { useToolkitServices } from '../../core/di/toolkit-context';
import { UldGuideCard } from './uld-guide__card';
import './uld-guide.css';

export function UldGuide() {
  const { referenceRepo } = useToolkitServices();
  const ulds = useMemo(() => referenceRepo.getUlds(), [referenceRepo]);
  const [typeFilter, setTypeFilter] = useState<'all' | 'container' | 'pallet'>('all');
  const [keyword, setKeyword] = useState('');
  const sectionRef = useGsapSectionReveal(`uld-${typeFilter}`);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return ulds.filter((u) => {
      if (typeFilter !== 'all' && u.type !== typeFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        u.code.toLowerCase().includes(q) ||
        u.iataCode.toLowerCase().includes(q) ||
        u.name.toLowerCase().includes(q) ||
        u.compatibleAircraft.some((ac) => ac.toLowerCase().includes(q))
      );
    });
  }, [ulds, typeFilter, keyword]);

  return (
    <div ref={sectionRef} className="uld-guide">
      <Alert
        type="info"
        showIcon
        message="Lưu ý kích thước kiện hàng đường Air: Máy bay thân hẹp (A320/A321) giới hạn chiều cao kiện thường ≤ 110 cm (thùng AKH) hoặc hàng rời nhỏ; hàng quá khổ (>160 cm cao) phải book Freighter (B747F/B777F)."
      />

      <Card size="small">
        <Space wrap style={{ width: '100%', justifyContent: 'space-between' }}>
          <Segmented<'all' | 'container' | 'pallet'>
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { label: 'Tất cả ULD', value: 'all' },
              { label: 'Thùng (Container)', value: 'container' },
              { label: 'Mâm (Pallet)', value: 'pallet' },
            ]}
          />
          <Input.Search
            allowClear
            placeholder="Tìm mã ULD (AKE, PMC) hoặc máy bay (A321, B777F)..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            style={{ width: 340, maxWidth: '100%' }}
          />
        </Space>
      </Card>

      <div className="uld-guide__grid">
        {filtered.map((uld) => (
          <UldGuideCard key={uld.code} uld={uld} />
        ))}
      </div>
    </div>
  );
}
