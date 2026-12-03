import { Card, Empty, Input, Segmented } from 'antd';
import { useMemo, useState } from 'react';
import { useGsapSectionReveal } from '../../core/animations/use-gsap-entrance';
import type { GlossaryCategory } from '../../core/contracts/reference.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';
import { LogisticsGlossaryCard } from './logistics-glossary__card';
import './logistics-glossary.css';

export function LogisticsGlossary() {
  const { referenceRepo } = useToolkitServices();
  const [category, setCategory] = useState<'all' | GlossaryCategory>('all');
  const [query, setQuery] = useState('');
  const sectionRef = useGsapSectionReveal(`glossary-${category}`);

  const terms = useMemo(
    () => referenceRepo.getGlossaryTerms(category === 'all' ? undefined : category),
    [referenceRepo, category],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return terms;
    }
    return terms.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        item.fullName.toLowerCase().includes(q) ||
        item.vietnameseTitle.toLowerCase().includes(q) ||
        item.explanationVi.toLowerCase().includes(q),
    );
  }, [terms, query]);

  return (
    <div ref={sectionRef} className="logistics-glossary">
      <Card size="small" data-gsap-stagger>
        <div className="logistics-glossary__filter-bar">
          <Segmented<'all' | GlossaryCategory>
            value={category}
            onChange={setCategory}
            options={[
              { label: 'Tất cả', value: 'all' },
              { label: 'Hàng Hải', value: 'sea' },
              { label: 'Hàng Không', value: 'air' },
              { label: 'Phụ Phí', value: 'surcharges' },
              { label: 'Chứng Từ', value: 'documents' },
              { label: 'Hải Quan', value: 'customs' },
            ]}
          />

          <Input.Search
            allowClear
            placeholder="Tra thuật ngữ (VGM, THC, BUP, B/L, ISF, Cut-off...)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ width: 340, maxWidth: '100%' }}
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card size="small">
          <Empty description="Không tìm thấy thuật ngữ phù hợp." />
        </Card>
      ) : (
        <div className="logistics-glossary__grid">
          {filtered.map((item) => (
            <LogisticsGlossaryCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
