import { PrinterOutlined } from '@ant-design/icons';
import { Button, Col, Descriptions, Divider, Input, Modal, Row, Table, Tag } from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import appLogo from '../../assets/logo.png';

export interface QuotePrintLine {
  key: string;
  description: string;
  unit: string;
  netVnd: number;
  vatRate: string;
  vatVnd: number;
  grossVnd: number;
}

export interface FreightCalculatorQuoteModalProps {
  open: boolean;
  onClose: () => void;
  modeTitle: string;
  cargoSummary: string;
  exchangeRateVnd: number;
  lines: QuotePrintLine[];
  totalBeforeVatVnd: number;
  totalVatVnd: number;
  totalAfterVatVnd: number;
}

const formatVnd = (val: number) => `${Math.round(val).toLocaleString('en-US')} ₫`;

export function FreightCalculatorQuoteModal({
  open,
  onClose,
  modeTitle,
  cargoSummary,
  exchangeRateVnd,
  lines,
  totalBeforeVatVnd,
  totalVatVnd,
  totalAfterVatVnd,
}: FreightCalculatorQuoteModalProps) {
  const [companyName, setCompanyName] = useState('LogiKit VN Logistics Co., Ltd');
  const [customerName, setCustomerName] = useState('Quý Khách Hàng / Đối Tác');
  const [routeLane, setRouteLane] = useState('VNSGN (Cát Lái / SGN) → USLAX / EU');
  const [validityNote, setValidityNote] = useState(
    `Hiệu lực đến ${dayjs().add(7, 'day').format('DD/MM/YYYY')}`,
  );

  return (
    <Modal
      open={open}
      onCancel={onClose}
      width={780}
      title="Xem Trước & In Báo Giá (Lưu PDF)"
      footer={[
        <Button key="close" onClick={onClose}>
          Đóng
        </Button>,
        <Button
          key="print"
          type="primary"
          icon={<PrinterOutlined />}
          onClick={() => window.print()}
        >
          In / Lưu Thành PDF
        </Button>,
      ]}
    >
      <div className="logi-printable-quote">
        <Row gutter={[12, 8]} className="logi-printable-quote__no-print" style={{ marginBottom: 14 }}>
          <Col xs={24} sm={12}>
            <Input
              size="small"
              addonBefore="Đơn vị báo giá"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
          </Col>
          <Col xs={24} sm={12}>
            <Input
              size="small"
              addonBefore="Khách hàng"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </Col>
          <Col xs={24} sm={12}>
            <Input
              size="small"
              addonBefore="Tuyến (POL→POD)"
              value={routeLane}
              onChange={(e) => setRouteLane(e.target.value)}
            />
          </Col>
          <Col xs={24} sm={12}>
            <Input
              size="small"
              addonBefore="Hiệu lực"
              value={validityNote}
              onChange={(e) => setValidityNote(e.target.value)}
            />
          </Col>
        </Row>

        <div
          style={{
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: 20,
            background: '#ffffff',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src={appLogo}
                alt="Logo"
                style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover' }}
              />
              <div>
                <div style={{ fontSize: 17, fontWeight: 700, color: '#0f2942' }}>
                  {companyName}
                </div>
                <div style={{ fontSize: 12.5, color: '#64748b' }}>
                  BÁO GIÁ DỊCH VỤ VẬN TẢI QUỐC TẾ (FREIGHT QUOTATION)
                </div>
              </div>
            </div>
            <Tag color="blue" style={{ fontWeight: 600 }}>
              {modeTitle}
            </Tag>
          </div>

          <Divider style={{ margin: '14px 0' }} />

          <Descriptions size="small" column={{ xs: 1, sm: 2 }}>
            <Descriptions.Item label="Kính gửi">{customerName}</Descriptions.Item>
            <Descriptions.Item label="Ngày báo giá">
              {dayjs().format('DD/MM/YYYY')} ({validityNote})
            </Descriptions.Item>
            <Descriptions.Item label="Tuyến vận chuyển">{routeLane}</Descriptions.Item>
            <Descriptions.Item label="Tỷ giá áp dụng">
              1 USD = {exchangeRateVnd.toLocaleString('en-US')} ₫
            </Descriptions.Item>
            <Descriptions.Item label="Quy cách lô hàng" span={2}>
              <strong>{cargoSummary}</strong>
            </Descriptions.Item>
          </Descriptions>

          <Table<QuotePrintLine>
            style={{ marginTop: 14 }}
            size="small"
            pagination={false}
            rowKey="key"
            dataSource={lines}
            columns={[
              { title: 'Hạng mục chi phí', dataIndex: 'description' },
              { title: 'ĐVT', dataIndex: 'unit', width: 95 },
              {
                title: 'Trước VAT',
                dataIndex: 'netVnd',
                align: 'right',
                render: (v: number) => formatVnd(v),
              },
              { title: 'VAT', dataIndex: 'vatRate', align: 'center', width: 64 },
              {
                title: 'Thành tiền',
                dataIndex: 'grossVnd',
                align: 'right',
                render: (v: number) => <strong>{formatVnd(v)}</strong>,
              },
            ]}
            footer={() => (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span>Tổng cộng trước VAT:</span>
                  <span>{formatVnd(totalBeforeVatVnd)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span>Tổng tiền thuế GTGT (VAT):</span>
                  <span>{formatVnd(totalVatVnd)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                  <span>TỔNG CỘNG THANH TOÁN (SAU VAT):</span>
                  <span style={{ color: '#0891b2', fontSize: 16 }}>
                    {formatVnd(totalAfterVatVnd)}
                  </span>
                </div>
              </div>
            )}
          />

          <div style={{ marginTop: 14, fontSize: 11.5, color: '#64748b', lineHeight: 1.5 }}>
            Lưu ý: Báo giá mang tính chất dự toán theo tỷ giá hiện tại, chưa bao gồm phí kiểm hóa (nếu phân luồng Đỏ), phí DEM/DET phát sinh ngoài Free Time và bảo hiểm hàng hóa (trừ khi có thỏa thuận khác).
          </div>
        </div>
      </div>
    </Modal>
  );
}
