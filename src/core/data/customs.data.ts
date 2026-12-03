import type {
  CustomsOfficeCode,
  CustomsProcedureCode,
  CustomsWarehouseCode,
} from '../contracts/customs.contract';

export const CUSTOMS_PROCEDURE_CODES: CustomsProcedureCode[] = [
  // Import
  {
    code: 'A11',
    direction: 'import',
    name: 'A11 — Nhập kinh doanh tiêu dùng',
    notes: 'Hàng hóa nhập khẩu để bán thương mại hoặc tiêu dùng trực tiếp tại nội địa.',
  },
  {
    code: 'A12',
    direction: 'import',
    name: 'A12 — Nhập kinh doanh sản xuất',
    notes: 'Doanh nghiệp nhập máy móc, nguyên liệu phục vụ sản xuất hàng hóa trong nước.',
  },
  {
    code: 'A41',
    direction: 'import',
    name: 'A41 — Nhập kinh doanh của DN thực hiện quyền NK',
    notes: 'Doanh nghiệp FDI thực hiện quyền nhập khẩu phân phối tại Việt Nam.',
  },
  {
    code: 'E21',
    direction: 'import',
    name: 'E21 — Nhập nguyên liệu gia công cho thương nhân nước ngoài',
    notes: 'Miễn thuế NK nếu đáp ứng điều kiện hợp đồng gia công.',
  },
  {
    code: 'E31',
    direction: 'import',
    name: 'E31 — Nhập nguyên liệu sản xuất xuất khẩu (SXXK)',
    notes: 'Nguyên liệu nhập để sản xuất hàng xuất khẩu (thuộc đối tượng miễn thuế SXXK).',
  },
  {
    code: 'G11',
    direction: 'import',
    name: 'G11 — Tạm nhập hàng kinh doanh tạm nhập tái xuất',
    notes: 'Hàng tạm nhập để tái xuất trong thời hạn quy định.',
  },
  {
    code: 'H11',
    direction: 'import',
    name: 'H11 — Hàng nhập khẩu khác (Phi mậu dịch / Hàng mẫu)',
    notes: 'Quà biếu, hàng mẫu không thanh toán, tài sản di chuyển, hành lý.',
  },
  // Export
  {
    code: 'B11',
    direction: 'export',
    name: 'B11 — Xuất kinh doanh',
    notes: 'Xuất khẩu thương mại thông thường ra nước ngoài hoặc vào khu phi thuế quan.',
  },
  {
    code: 'B12',
    direction: 'export',
    name: 'B12 — Xuất sau khi đã tạm xuất',
    notes: 'Xuất khẩu bán đứt hàng đã tạm xuất trước đó.',
  },
  {
    code: 'B13',
    direction: 'export',
    name: 'B13 — Xuất khẩu hàng đã nhập khẩu (Trả lại / Tái xuất)',
    notes: 'Xuất trả hàng nhập khẩu bị lỗi, sai quy cách hoặc không tiêu thụ được.',
  },
  {
    code: 'E52',
    direction: 'export',
    name: 'E52 — Xuất sản phẩm gia công cho thương nhân nước ngoài',
    notes: 'Xuất trả thành phẩm gia công theo hợp đồng gia công (liên quan E21).',
  },
  {
    code: 'E62',
    direction: 'export',
    name: 'E62 — Xuất sản phẩm sản xuất xuất khẩu (SXXK)',
    notes: 'Xuất thành phẩm sản xuất từ nguyên liệu SXXK (liên quan E31).',
  },
  {
    code: 'G21',
    direction: 'export',
    name: 'G21 — Tái xuất hàng kinh doanh tạm nhập tái xuất',
    notes: 'Thanh khoản tờ khai tạm nhập G11.',
  },
  {
    code: 'H21',
    direction: 'export',
    name: 'H21 — Xuất khẩu hàng khác (Phi mậu dịch / Hàng mẫu)',
    notes: 'Hàng mẫu gửi đi nước ngoài, quà biếu không thu tiền.',
  },
];

export const CUSTOMS_OFFICES: CustomsOfficeCode[] = [
  { code: '02CI', name: '02CI — Chi cục HQ CK Cảng Sài Gòn KV I (Cát Lái)', region: 'Miền Nam', mode: 'sea' },
  { code: '02IK', name: '02IK — Chi cục HQ CK Sân bay QT Tân Sơn Nhất', region: 'Miền Nam', mode: 'air' },
  { code: '02PJ', name: '02PJ — Chi cục HQ Chuyển phát nhanh TP.HCM', region: 'Miền Nam', mode: 'express' },
  { code: '35BE', name: '35BE — Chi cục HQ CK Cảng Cái Mép', region: 'Miền Nam', mode: 'sea' },
  { code: '03CC', name: '03CC — Chi cục HQ CK Cảng Hải Phòng KV III (Tân Vũ / Nam Đình Vũ)', region: 'Miền Bắc', mode: 'sea' },
  { code: '03PA', name: '03PA — Chi cục HQ CK Cảng Đình Vũ / Lạch Huyện', region: 'Miền Bắc', mode: 'sea' },
  { code: '01IK', name: '01IK — Chi cục HQ CK Sân bay QT Nội Bài', region: 'Miền Bắc', mode: 'air' },
  { code: '01PJ', name: '01PJ — Chi cục HQ Chuyển phát nhanh Hà Nội', region: 'Miền Bắc', mode: 'express' },
  { code: '04CI', name: '04CI — Chi cục HQ CK Cảng Đà Nẵng (Tiên Sa)', region: 'Miền Trung', mode: 'sea' },
  { code: '04IK', name: '04IK — Chi cục HQ CK Sân bay QT Đà Nẵng', region: 'Miền Trung', mode: 'air' },
];

export const CUSTOMS_WAREHOUSES: CustomsWarehouseCode[] = [
  { code: '02CIS01', officeCode: '02CI', name: '02CIS01 — Kho/Bãi Tân Cảng Cát Lái' },
  { code: '02CIS02', officeCode: '02CI', name: '02CIS02 — Kho CFS Cát Lái (Hàng lẻ LCL)' },
  { code: '02IKC01', officeCode: '02IK', name: '02IKC01 — Kho Hàng Hóa Tân Sơn Nhất (TCS)' },
  { code: '02IKC02', officeCode: '02IK', name: '02IKC02 — Kho Hàng Hóa Sài Gòn (SCSC)' },
  { code: '02PJ001', officeCode: '02PJ', name: '02PJ001 — Kho Chuyển phát nhanh Tân Sơn Nhất' },
  { code: '35BES01', officeCode: '35BE', name: '35BES01 — Cảng Quốc tế Tân Cảng Cái Mép (TCIT / CMIT)' },
  { code: '03CCS01', officeCode: '03CC', name: '03CCS01 — Cảng Tân Vũ / Hải Phòng' },
  { code: '03PAS01', officeCode: '03PA', name: '03PAS01 — Cảng Quốc tế Hải Phòng (HICT Lạch Huyện)' },
  { code: '01IKC01', officeCode: '01IK', name: '01IKC01 — Kho Hàng Hóa Nội Bài (NCTS)' },
  { code: '01IKC02', officeCode: '01IK', name: '01IKC02 — Kho Hàng Không ACSV Nội Bài' },
  { code: '01IKC03', officeCode: '01IK', name: '01IKC03 — Kho Hàng Không ALS Nội Bài' },
  { code: '04CIS01', officeCode: '04CI', name: '04CIS01 — Cảng Tiên Sa Đà Nẵng' },
  { code: '04IKC01', officeCode: '04IK', name: '04IKC01 — Kho Hàng Hóa Sân bay Đà Nẵng' },
];

export const VNACCS_TRANSPORT_METHODS = [
  { code: '1', label: '1 — Đường không (Air)' },
  { code: '2', label: '2 — Đường biển (Container)' },
  { code: '3', label: '3 — Đường biển (Không Container / Hàng rời)' },
  { code: '4', label: '4 — Đường bộ (Xe tải)' },
  { code: '5', label: '5 — Đường sắt' },
  { code: '9', label: '9 — Phương thức khác' },
];

export const VNACCS_UNITS = [
  { code: 'PCE', label: 'PCE — Cái / Chiếc' },
  { code: 'SET', label: 'SET — Bộ' },
  { code: 'KGM', label: 'KGM — Kilogram' },
  { code: 'TNE', label: 'TNE — Tấn' },
  { code: 'MTR', label: 'MTR — Mét' },
  { code: 'MTK', label: 'MTK — Mét vuông' },
  { code: 'MTQ', label: 'MTQ — Mét khối' },
  { code: 'LTR', label: 'LTR — Lít' },
  { code: 'CTN', label: 'CTN — Thùng Carton' },
  { code: 'PKG', label: 'PKG — Kiện' },
];
