import type { GlossaryTerm } from '../contracts/reference.contract';

export const GLOSSARY_DATA: GlossaryTerm[] = [
  // Sea Freight
  {
    id: 'fcl-lcl',
    term: 'FCL / LCL',
    fullName: 'Full Container Load / Less than Container Load',
    vietnameseTitle: 'Hàng nguyên container / Hàng lẻ đóng ghép',
    category: 'sea',
    explanationVi:
      'FCL là lô hàng thuê trọn một hoặc nhiều container; LCL là hàng lẻ không đủ một container nên phải đóng ghép chung với chủ hàng khác tại kho CFS.',
    exampleVi: 'Lô 18 CBM nên cân nhắc đi FCL 20\'DC thay vì LCL 18 W/M.',
  },
  {
    id: 'cy-cfs',
    term: 'CY / CFS',
    fullName: 'Container Yard / Container Freight Station',
    vietnameseTitle: 'Bãi container / Kho gom hàng lẻ',
    category: 'sea',
    explanationVi:
      'CY là bãi chứa container nguyên (FCL) trong cảng hoặc depot; CFS là kho dùng để đóng/rút hàng lẻ (LCL) và phân loại theo từng vận đơn.',
    exampleVi: 'Hàng FCL hạ bãi CY Cát Lái; hàng LCL giao vào kho CFS số 3.',
  },
  {
    id: 'vgm',
    term: 'VGM',
    fullName: 'Verified Gross Mass',
    vietnameseTitle: 'Xác nhận tổng khối lượng container',
    category: 'sea',
    explanationVi:
      'Tổng trọng lượng toàn phần của container đã đóng hàng (gồm hàng + bao bì + chèn lót + vỏ container) bắt buộc khai theo công ước SOLAS trước khi xếp lên tàu.',
    exampleVi: 'Trễ Cut-off VGM sẽ khiến container bị rớt tàu (roll cont).',
  },
  {
    id: 'pol-pod',
    term: 'POL / POD',
    fullName: 'Port of Loading / Port of Discharge',
    vietnameseTitle: 'Cảng bốc hàng / Cảng dỡ hàng',
    category: 'sea',
    explanationVi:
      'POL là cảng xếp hàng lên tàu tại nước xuất; POD là cảng dỡ hàng xuống khỏi tàu tại nước nhập (có thể khác với Place of Delivery cuối cùng).',
    exampleVi: 'POL: VNSGN (Cát Lái) — POD: USLAX (Los Angeles).',
  },
  {
    id: 'etd-eta',
    term: 'ETD / ETA / ATD / ATA',
    fullName: 'Estimated / Actual Time of Departure & Arrival',
    vietnameseTitle: 'Thời gian khởi hành / cập cảng dự kiến & thực tế',
    category: 'sea',
    explanationVi:
      'ETD/ETA là lịch tàu hoặc chuyến bay dự kiến chạy/đến; ATD/ATA là thời điểm tàu hoặc máy bay thực tế rời cảng/hạ cánh (mốc tính Free Time lưu kho/lưu bãi).',
    exampleVi: 'Phí lưu bãi DEM thường bắt đầu tính từ ngày ATA tàu cập cảng dỡ.',
  },
  {
    id: 'feeder-mother',
    term: 'Feeder / Mother Vessel',
    fullName: 'Feeder Ship / Mother Vessel',
    vietnameseTitle: 'Tàu gom (tàu con) / Tàu mẹ',
    category: 'sea',
    explanationVi:
      'Feeder là tàu nhỏ chở container từ cảng cửa ngõ (như Cát Lái, Hải Phòng) ra cảng trung chuyển (Singapore, Busan, Cái Mép) để xếp lên tàu mẹ lớn đi xuyên đại dương.',
    exampleVi: 'Từ Cát Lái đi Feeder sang Singapore chuyển tải lên Mother Vessel đi Rotterdam.',
  },
  {
    id: 'dem-det',
    term: 'DEM / DET',
    fullName: 'Demurrage / Detention',
    vietnameseTitle: 'Phí lưu bãi container tại cảng / Phí lưu vỏ ngoài cảng',
    category: 'sea',
    explanationVi:
      'DEM tính từ khi container hạ xuống bãi cảng đến khi kéo ra khỏi cảng (vượt Free Time); DET tính từ khi kéo container ra ngoài đến khi trả vỏ rỗng về depot chỉ định.',
    exampleVi: 'Hãng tàu cho 5 ngày DEM + 7 ngày DET tại cảng đến.',
  },
  {
    id: 'roll-cont',
    term: 'Roll / Shut-out',
    fullName: 'Rolled Cargo / Shut-out Container',
    vietnameseTitle: 'Rớt tàu (chuyển sang chuyến sau)',
    category: 'sea',
    explanationVi:
      'Tình trạng container đã hạ bãi nhưng không được xếp lên tàu theo booking ban đầu do tàu quá tải, trễ Cut-off hoặc kiểm hóa hải quan.',
    exampleVi: 'Cao điểm trước Tết dễ bị hãng tàu roll booking sang tàu tuần kế tiếp.',
  },

  // Air Freight
  {
    id: 'cw-vw',
    term: 'CW / VW / GW',
    fullName: 'Chargeable Weight / Volumetric Weight / Gross Weight',
    vietnameseTitle: 'Trọng lượng tính cước / Thể tích / Thực tế',
    category: 'air',
    explanationVi:
      'Trong hàng không, CW = max(GW, VW) làm tròn lên bội số 0.5 kg. Chuẩn IATA dùng VW = (Dài × Rộng × Cao cm) ÷ 6000; chuyển phát nhanh Express thường chia 5000.',
    exampleVi: 'Kiện nặng 80 kg nhưng quy đổi thể tích 160 kg → hãng bay thu theo CW = 160 kg.',
  },
  {
    id: 'mawb-hawb',
    term: 'MAWB / HAWB',
    fullName: 'Master Air Waybill / House Air Waybill',
    vietnameseTitle: 'Vận đơn chủ / Vận đơn thứ cấp hàng không',
    category: 'air',
    explanationVi:
      'MAWB do hãng hàng không phát hành cho Forwarder/Consolidator; HAWB do Forwarder phát hành cho chủ hàng thực tế (Shipper/Consignee).',
    exampleVi: 'Một MAWB có thể gom nhiều HAWB của các khách hàng khác nhau trên cùng chuyến bay.',
  },
  {
    id: 'uld',
    term: 'ULD (AKE / PMC)',
    fullName: 'Unit Load Device',
    vietnameseTitle: 'Thùng / Mâm chứa hàng chuyên dụng máy bay',
    category: 'air',
    explanationVi:
      'Thiết bị tiêu chuẩn dùng để chất hàng hóa vào khoang máy bay, gồm dạng thùng kín có vát cạnh (AKE/LD3, AKH) và dạng mâm phẳng có lưới chằng (PMC, PAG).',
    exampleVi: 'Hàng BUP đóng nguyên mâm PMC sẽ tiết kiệm phí xử lý tại kho sân bay.',
  },
  {
    id: 'bup',
    term: 'BUP',
    fullName: 'Bulk Unitization Program',
    vietnameseTitle: 'Đóng nguyên mâm / thùng ULD bởi Forwarder',
    category: 'air',
    explanationVi:
      'Hình thức Forwarder tự chất hàng lên mâm/thùng ULD theo contour chuẩn trước khi giao cho hãng bay, giúp hưởng giá cước ưu đãi theo Pivot Weight.',
    exampleVi: 'Book giá BUP mâm PMC Pivot 1,600 kg tuyến SGN → FRA.',
  },
  {
    id: 'dgr-msds',
    term: 'DGR / DGD / MSDS',
    fullName: 'Dangerous Goods Regulations / Declaration / Safety Data Sheet',
    vietnameseTitle: 'Quy định hàng nguy hiểm / Bản khai DG / Bảng an toàn hóa chất',
    category: 'air',
    explanationVi:
      'Bộ quy chuẩn IATA DGR cho hàng nguy hiểm (pin Lithium UN3480/3481, hóa chất, chất lỏng dễ cháy). Kho sân bay yêu cầu MSDS để xét duyệt an toàn bay trước khi nhận hàng.',
    exampleVi: 'Hàng có pin Lithium đi Air phải đính kèm MSDS mới nhất và nhãn pin chuẩn IATA.',
  },
  {
    id: 'x-ray-cooling',
    term: 'X-Ray / Cooling-off',
    fullName: 'Security Screening / 24h Cooling-off Period',
    vietnameseTitle: 'Soi chiếu an ninh / Lưu cách ly 24 giờ',
    category: 'air',
    explanationVi:
      'Mọi hàng xuất đường Air phải qua máy soi chiếu X-Ray tại kho (TCS/SCSC/NCTS). Kiện quá khổ máy soi hoặc hàng nghi vấn phải áp dụng kiểm tra vật lý hoặc cách ly 24h.',
    exampleVi: 'Máy móc đặc nguyên khối không xuyên tia X phải giao sớm để làm thủ tục lưu kho 24h.',
  },

  // Surcharges
  {
    id: 'thc',
    term: 'THC',
    fullName: 'Terminal Handling Charge',
    vietnameseTitle: 'Phí xếp dỡ tại cảng',
    category: 'surcharges',
    explanationVi:
      'Phụ phí xếp dỡ container hoặc hàng lẻ từ bãi/tàu tại cảng xếp (O-THC) và cảng dỡ (D-THC), thu theo từng container (FCL) hoặc theo W/M (LCL).',
    exampleVi: 'THC 20\'DC tại Việt Nam thường dao động khoảng 125–145 USD/cont (quy đổi VND + VAT).',
  },
  {
    id: 'cfs-fee',
    term: 'CFS Fee',
    fullName: 'Container Freight Station Fee',
    vietnameseTitle: 'Phí khai thác kho hàng lẻ',
    category: 'surcharges',
    explanationVi:
      'Phí bốc xếp, đóng gói, dỡ hàng và quản lý hàng lẻ tại kho CFS ở đầu xuất hoặc đầu nhập, tính theo đơn vị W/M (1 CBM = 1,000 kg).',
    exampleVi: 'Phí CFS thường thu tối thiểu 1 W/M và chịu thuế VAT 8% hoặc 10% tại Việt Nam.',
  },
  {
    id: 'baf-ebs-lss',
    term: 'BAF / EBS / LSS',
    fullName: 'Bunker Adjustment / Emergency Bunker / Low Sulphur Surcharge',
    vietnameseTitle: 'Phụ phí nhiên liệu / Nhiên liệu lưu huỳnh thấp',
    category: 'surcharges',
    explanationVi:
      'Nhóm phụ phí biến động giá nhiên liệu tàu biển: BAF (tuyến Âu/Mỹ), EBS (tuyến Nội Á), và LSS (phí nhiên liệu ít lưu huỳnh chuẩn IMO 2020).',
    exampleVi: 'Khi báo giá All-in cần hỏi rõ đã gồm LSS và EBS hay chưa.',
  },
  {
    id: 'pss-gri',
    term: 'PSS / GRI',
    fullName: 'Peak Season Surcharge / General Rate Increase',
    vietnameseTitle: 'Phụ phí mùa cao điểm / Tăng giá cước chung',
    category: 'surcharges',
    explanationVi:
      'PSS được hãng tàu/hãng bay áp dụng vào mùa cao điểm (Q3–Q4 hoặc trước Tết); GRI là đợt điều chỉnh tăng cước nền theo thông báo định kỳ (thường đầu/giữa tháng).',
    exampleVi: 'Hãng tàu thông báo áp dụng GRI +$300/20\' từ ngày 01 hàng tháng.',
  },
  {
    id: 'fsc-ssc',
    term: 'FSC / SSC',
    fullName: 'Fuel Surcharge / Security Surcharge',
    vietnameseTitle: 'Phụ phí xăng dầu / Phụ phí an ninh hàng không',
    category: 'surcharges',
    explanationVi:
      'Hai phụ phí phổ biến nhất đi kèm Air Freight, tính theo mỗi kg Chargeable Weight (hoặc gộp thành giá All-in tùy hãng bay).',
    exampleVi: 'Air Rate $2.80 + FSC $0.45 + SSC $0.15 = $3.40/kg CW.',
  },

  // Documents
  {
    id: 'bl-types',
    term: 'Original / Surrender / Seaway B/L',
    fullName: 'Original Bill of Lading / Surrendered B/L / Sea Waybill',
    vietnameseTitle: 'Vận đơn gốc / Vận đơn điện giao hàng / Giấy gửi hàng đường biển',
    category: 'documents',
    explanationVi:
      'Original B/L yêu cầu xuất trình bản gốc để lấy D/O; Surrendered B/L (Telex Release) cho phép lấy hàng bằng bản scan sau khi đã thu hồi bản gốc/thanh toán; Seaway Bill giao thẳng cho Consignee không cần B/L gốc.',
    exampleVi: 'Tuyến ngắn Nội Á (Trung Quốc, Hàn Quốc) rất hay dùng Surrendered B/L để kịp lấy hàng.',
  },
  {
    id: 'si-cut-off',
    term: 'SI / Cut-off Time',
    fullName: 'Shipping Instruction / Closing Time',
    vietnameseTitle: 'Chi tiết làm vận đơn / Giờ cắt máng (hạn chót)',
    category: 'documents',
    explanationVi:
      'SI là thông tin Shipper gửi hãng tàu để lên Draft B/L. Cut-off gồm SI Cut-off (hạn nộp chi tiết bill), VGM Cut-off và CY Cut-off (hạn hạ cont thanh lý xong tại cảng).',
    exampleVi: 'Nộp trễ SI Cut-off sẽ phát sinh phí Late SI / Amend Manifest.',
  },
  {
    id: 'do-an',
    term: 'A/N & D/O (e-DO)',
    fullName: 'Arrival Notice & Delivery Order',
    vietnameseTitle: 'Giấy báo hàng đến & Lệnh giao hàng',
    category: 'documents',
    explanationVi:
      'A/N do hãng tàu/Forwarder gửi trước khi tàu/bay đến để thông báo ETA và Local Charges; D/O (hoặc lệnh điện tử e-DO) là chứng từ bắt buộc để người nhập khẩu rút hàng khỏi cảng/kho.',
    exampleVi: 'Thanh toán Local Charges và nộp Original B/L (nếu có) để đổi lấy e-DO.',
  },
  {
    id: 'co',
    term: 'C/O (Form D, E, AK, EUR.1)',
    fullName: 'Certificate of Origin',
    vietnameseTitle: 'Giấy chứng nhận xuất xứ hàng hóa',
    category: 'documents',
    explanationVi:
      'Chứng từ xác nhận xuất xứ hàng hóa giúp người nhập khẩu hưởng thuế suất ưu đãi đặc biệt theo các FTA (Form D - ASEAN, Form E - Trung Quốc, Form AK/VK - Hàn Quốc, EUR.1 - EU).',
    exampleVi: 'Có C/O Form E hợp lệ giúp giảm thuế NK nhiều mặt hàng từ 15% xuống 0%.',
  },

  // Customs & Security
  {
    id: 'vnaccs-ecus',
    term: 'VNACCS / ECUS5',
    fullName: 'Vietnam Automated Cargo And Port Consolidated System',
    vietnameseTitle: 'Hệ thống thông quan tự động & Phần mềm khai báo',
    category: 'customs',
    explanationVi:
      'VNACCS là hệ thống thông quan điện tử của Hải quan Việt Nam phân 3 luồng (Xanh - miễn kiểm, Vàng - kiểm hồ sơ, Đỏ - kiểm thực tế hàng hóa); ECUS5 là phần mềm khai báo phổ biến nhất kết nối VNACCS qua USB Token.',
    exampleVi: 'Tờ khai phân luồng Xanh được thông quan tự động ngay sau khi nộp thuế.',
  },
  {
    id: 'hs-code',
    term: 'HS Code',
    fullName: 'Harmonized System Code',
    vietnameseTitle: 'Mã phân loại hàng hóa xuất nhập khẩu',
    category: 'customs',
    explanationVi:
      'Mã số hàng hóa chuẩn quốc tế (tại Việt Nam dùng 8 chữ số) để xác định mức thuế suất NK/XK, VAT và chính sách quản lý chuyên ngành (giấy phép, kiểm dịch, hợp quy).',
    exampleVi: 'Áp sai HS Code khi khai hải quan có thể bị truy thu thuế và phạt hành chính.',
  },
  {
    id: 'ams-isf-ics2',
    term: 'AMS / ISF / ICS2',
    fullName: 'Automated Manifest System / Importer Security Filing / EU ICS2',
    vietnameseTitle: 'Khai báo an ninh trước xếp hàng tuyến Mỹ & EU',
    category: 'customs',
    explanationVi:
      'Tuyến đi Mỹ bắt buộc khai AMS và ISF (10+2) trước 24h tàu xếp hàng (phạt tới $5,000 nếu trễ ISF); tuyến EU áp dụng khai ENS/ICS2 trước khi hàng rời điểm xuất.',
    exampleVi: 'Hàng đi USLAX phải gửi thông tin ISF cho đại lý Mỹ ít nhất 48h trước ETD.',
  },
];
