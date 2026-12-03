import { Descriptions, Drawer, Grid, Tag, Typography } from 'antd';
import type { IncotermRule, PartyResponsibility } from '../../core/contracts/reference.contract';

export interface IncotermsMatrixDetailDrawerProps {
  rule: IncotermRule | null;
  onClose: () => void;
}

function renderPartyTag(party: PartyResponsibility) {
  if (party === 'seller') {
    return <Tag color="blue">Người Bán (Seller)</Tag>;
  }
  if (party === 'buyer') {
    return <Tag color="orange">Người Mua (Buyer)</Tag>;
  }
  return <Tag color="purple">Thỏa thuận / Chia sẻ</Tag>;
}

export function IncotermsMatrixDetailDrawer({
  rule,
  onClose,
}: IncotermsMatrixDetailDrawerProps) {
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.sm;

  return (
    <Drawer
      title={rule ? `Incoterm 2020: ${rule.code} — ${rule.name}` : 'Chi tiết Incoterm'}
      open={Boolean(rule)}
      onClose={onClose}
      size={isMobile ? '100%' : 'large'}
      resizable={!isMobile}
      styles={{
        body: { padding: isMobile ? 16 : 24 },
      }}
    >
      {rule && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Typography.Paragraph style={{ margin: 0, fontSize: 14.5, lineHeight: 1.65 }}>
            {rule.summaryVi}
          </Typography.Paragraph>

          <Descriptions
            bordered
            column={1}
            layout={isMobile ? 'vertical' : 'horizontal'}
            size="middle"
            styles={{
              label: isMobile
                ? { fontWeight: 600, background: '#f8fafc' }
                : { width: 200, fontWeight: 600, background: '#f8fafc' },
              content: { lineHeight: 1.6 },
            }}
          >
            <Descriptions.Item label="Nhóm phương thức">
              {rule.group === 'any-mode' ? (
                <Tag color="geekblue" style={{ whiteSpace: 'normal', paddingBlock: 3 }}>
                  Mọi phương thức (Air / Sea / Road / Multimodal)
                </Tag>
              ) : (
                <Tag color="cyan" style={{ whiteSpace: 'normal', paddingBlock: 3 }}>
                  Chỉ Đường Biển & Thủy Nội Địa
                </Tag>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Chuyển giao RỦI RO">
              <strong>{rule.riskTransferPoint}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="Chuyển giao CHI PHÍ">
              {rule.costTransferPoint}
            </Descriptions.Item>
            <Descriptions.Item label="Hải quan Xuất khẩu">
              {renderPartyTag(rule.exportCustoms)}
            </Descriptions.Item>
            <Descriptions.Item label="Cước vận tải chính">
              {renderPartyTag(rule.mainCarriage)}
            </Descriptions.Item>
            <Descriptions.Item label="Bảo hiểm hàng hóa">
              {rule.insurance === 'seller-all' ? (
                <Tag color="green" style={{ whiteSpace: 'normal', paddingBlock: 3 }}>
                  Người bán mua mức tối đa (ICC A - 110%)
                </Tag>
              ) : rule.insurance === 'seller-min' ? (
                <Tag color="gold" style={{ whiteSpace: 'normal', paddingBlock: 3 }}>
                  Người bán mua mức tối thiểu (ICC C)
                </Tag>
              ) : (
                <Tag style={{ whiteSpace: 'normal', paddingBlock: 3 }}>
                  Không bắt buộc (Người mua tự mua nếu cần)
                </Tag>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Hải quan Nhập khẩu">
              {renderPartyTag(rule.importCustoms)}
            </Descriptions.Item>
            <Descriptions.Item label="Phù hợp nhất cho">
              {rule.bestForVi}
            </Descriptions.Item>
          </Descriptions>
        </div>
      )}
    </Drawer>
  );
}
