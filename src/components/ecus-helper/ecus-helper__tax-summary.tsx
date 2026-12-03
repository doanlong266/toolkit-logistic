import {
  CheckCircleOutlined,
  CopyOutlined,
  DownloadOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { Alert, Button, Card, message, Space, Table, Tag } from 'antd';
import type {
  CustomsCalculationResult,
  CustomsHeaderInput,
  CustomsLineItem,
} from '../../core/contracts/customs.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';

export interface EcusHelperTaxSummaryProps {
  header: CustomsHeaderInput;
  items: CustomsLineItem[];
  result: CustomsCalculationResult;
}

const formatVnd = (v: number) => `${Math.round(v).toLocaleString('en-US')} ₫`;

export function EcusHelperTaxSummary({
  header,
  items,
  result,
}: EcusHelperTaxSummaryProps) {
  const { customsCalculator } = useToolkitServices();

  const handleDownloadCsv = () => {
    const csv = customsCalculator.buildEcusCsv(header, items);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ECUS5_${header.direction.toUpperCase()}_${header.procedureCode}_${header.blOrAwbNo || 'DRAFT'}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    message.success('Đã xuất file CSV danh sách hàng chuẩn bị nhập ECUS5!');
  };

  const handleCopyDraft = async () => {
    const lines = [
      `[DRAFT TỜ KHAI ECUS5 / VNACCS - ${header.direction === 'import' ? 'NHẬP KHẨU (IDA)' : 'XUẤT KHẨU (EDA)'}]`,
      `- Mã loại hình: ${header.procedureCode} | Chi cục HQ: ${header.officeCode} | Kho: ${header.warehouseCode}`,
      `- Số vận đơn: ${header.blOrAwbNo || '(Chưa nhập)'} | PTVT: ${header.transportMethodCode} | Incoterm: ${header.incotermCode}`,
      `- Trị giá hóa đơn: ${result.totalInvoiceForeign.toFixed(2)} ${header.invoiceCurrency}`,
      `- Trị giá tính thuế HQ: ${formatVnd(result.totalCustomsValueVnd)} (Tỷ giá ${header.customsExchangeRateVnd.toLocaleString('en-US')} ₫)`,
      `- Thuế NK/XK: ${formatVnd(result.totalImportExportTaxVnd)}`,
      `- Thuế TTĐB: ${formatVnd(result.totalSpecialConsumptionTaxVnd)}`,
      `- Thuế VAT hàng hóa: ${formatVnd(result.totalVatVnd)}`,
      `- TỔNG THUẾ PHẢI NỘP NSNN: ${formatVnd(result.grandTotalTaxVnd)}`,
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    message.success('Đã copy tóm tắt tờ khai ECUS5 để check draft!');
  };

  return (
    <div className="ecus-helper__bottom-grid">
      <Card
        size="small"
        title="Kiểm Tra Lỗi Nghiệp Vụ Trước Khi Truyền ECUS5"
        extra={
          result.issues.length === 0 ? (
            <Tag color="green" icon={<CheckCircleOutlined />}>
              Đạt kiểm tra cơ bản
            </Tag>
          ) : (
            <Tag color="orange" icon={<ExclamationCircleOutlined />}>
              {result.issues.length} lưu ý
            </Tag>
          )
        }
        data-gsap-stagger
      >
        {result.issues.length === 0 ? (
          <Alert
            type="success"
            showIcon
            message="Thông tin tờ khai cơ bản hợp lệ (đã có số vận đơn, mã kho, mã HS 8 số và khớp điều kiện Incoterm)."
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {result.issues.map((issue) => (
              <Alert
                key={issue.id}
                type={issue.severity}
                showIcon
                message={issue.message}
              />
            ))}
          </div>
        )}
      </Card>

      <Card
        size="small"
        title="Tổng Hợp Nghĩa Vụ Thuế & Xuất Dữ Liệu ECUS5"
        extra={
          <Space>
            <Button size="small" icon={<CopyOutlined />} onClick={handleCopyDraft}>
              Copy Draft
            </Button>
            <Button
              type="primary"
              size="small"
              icon={<DownloadOutlined />}
              onClick={handleDownloadCsv}
            >
              Xuất CSV ECUS5
            </Button>
          </Space>
        }
        data-gsap-stagger
      >
        <Table
          size="small"
          pagination={false}
          rowKey="taxName"
          dataSource={[
            {
              taxName: `Thuế ${header.direction === 'import' ? 'Nhập khẩu' : 'Xuất khẩu'}`,
              amount: result.totalImportExportTaxVnd,
            },
            {
              taxName: 'Thuế Tiêu thụ đặc biệt (TTĐB)',
              amount: result.totalSpecialConsumptionTaxVnd,
            },
            {
              taxName: 'Thuế Bảo vệ môi trường (BVMT)',
              amount: result.totalEnvTaxVnd,
            },
            {
              taxName: 'Thuế GTGT (VAT) hàng XNK',
              amount: result.totalVatVnd,
            },
          ]}
          columns={[
            { title: 'Sắc thuế', dataIndex: 'taxName' },
            {
              title: 'Số tiền (VND)',
              dataIndex: 'amount',
              align: 'right',
              render: (v: number) => <strong>{formatVnd(v)}</strong>,
            },
          ]}
          footer={() => (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
              <span>Tổng số thuế phải nộp NSNN:</span>
              <span style={{ color: '#dc2626', fontSize: 16 }}>
                {formatVnd(result.grandTotalTaxVnd)}
              </span>
            </div>
          )}
        />
      </Card>
    </div>
  );
}
