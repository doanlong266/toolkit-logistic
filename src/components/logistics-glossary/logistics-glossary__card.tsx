import { CopyOutlined } from '@ant-design/icons';
import { Button, Card, message, Tag, Tooltip, Typography } from 'antd';
import type { GlossaryCategory, GlossaryTerm } from '../../core/contracts/reference.contract';

export interface LogisticsGlossaryCardProps {
  item: GlossaryTerm;
}

const CATEGORY_BADGE: Record<GlossaryCategory, { label: string; color: string }> = {
  sea: { label: 'Hàng Hải', color: 'cyan' },
  air: { label: 'Hàng Không', color: 'blue' },
  surcharges: { label: 'Phụ Phí', color: 'orange' },
  documents: { label: 'Chứng Từ', color: 'geekblue' },
  customs: { label: 'Hải Quan', color: 'purple' },
};

export function LogisticsGlossaryCard({ item }: LogisticsGlossaryCardProps) {
  const badge = CATEGORY_BADGE[item.category];

  const handleCopy = async () => {
    await navigator.clipboard.writeText(
      `${item.term} (${item.fullName}) — ${item.vietnameseTitle}: ${item.explanationVi}`,
    );
    message.success(`Đã copy thuật ngữ ${item.term}!`);
  };

  return (
    <Card
      size="small"
      className="logistics-glossary__card"
      title={
        <span style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>{item.term}</span>
      }
      extra={
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Tag color={badge.color} style={{ marginInlineEnd: 0 }}>
            {badge.label}
          </Tag>
          <Tooltip title="Copy giải thích">
            <Button type="text" size="small" icon={<CopyOutlined />} onClick={handleCopy} />
          </Tooltip>
        </div>
      }
      data-gsap-stagger
    >
      <Typography.Text
        type="secondary"
        style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}
      >
        {item.fullName}
      </Typography.Text>

      <Typography.Text strong style={{ display: 'block', marginBottom: 8, color: '#0891b2' }}>
        {item.vietnameseTitle}
      </Typography.Text>

      <Typography.Paragraph style={{ marginBottom: 0, fontSize: 13.5, lineHeight: 1.55 }}>
        {item.explanationVi}
      </Typography.Paragraph>

      <div className="logistics-glossary__example">
        <strong>Ví dụ:</strong> {item.exampleVi}
      </div>
    </Card>
  );
}
