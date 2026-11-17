import type { PortalConfig } from '../types';

export const DEFAULT_PORTAL_CONFIG: PortalConfig = {
  header: {
    orgName: 'CÔNG AN THÀNH PHỐ ĐÀ NẴNG',
    unitName: 'PHÒNG CẢNH SÁT GIAO THÔNG',
    brandTitle: 'PHÒNG CẢNH SÁT GIAO THÔNG',
    brandSubtitle: 'THỦ TỤC GIẤY PHÉP LÁI XE',
    hotline: '0236.3822.345',
    logoUrl: '/assets/aistudio/Phu_hieu_canh_sat_giao_thong_b6c8b7fd.png',
    navLabels: {
      home: 'Trang chủ',
      articles: 'Bài viết & Thông báo',
      procedures: 'Thủ tục GPLX',
      wizard: 'Tra cứu thủ tục',
      legal: 'Văn bản pháp luật',
      faqs: 'Hỏi đáp',
      contact: 'Liên hệ',
    },
  },
  banner: {
    badgeText: 'PHÒNG CẢNH SÁT GIAO THÔNG – CÔNG AN TP ĐÀ NẴNG',
    titlePrefix: 'TRA CỨU VÀ HƯỚNG DẪN',
    titleHighlight: 'THỦ TỤC GIẤY PHÉP LÁI XE',
    description:
      'Cung cấp thông tin, hướng dẫn thành phần hồ sơ, trình tự thực hiện và các quy định pháp luật liên quan đến việc cấp, đổi, cấp lại và phục hồi điểm giấy phép lái xe theo quy định mới nhất của Bộ Công an.',
    searchPlaceholder: 'Bạn đang cần tìm thủ tục gì? (ví dụ: đổi bằng lái, mất bằng, quá hạn...)',
    wizardCtaText: 'Bạn chưa biết mình thuộc trường hợp nào? Thử Công cụ tra cứu theo tình huống',
    backgroundImageUrl: '/src/assets/images/danang_civic_traffic_1794322105604.jpg',
    heroPhotoUrl: '/src/assets/images/hero_danang_admin_desk_1794322106378.jpg',
    heroPhotoBadge: 'Phục vụ nhân dân tận tình, chu đáo',
    heroPhotoCaption: 'Trung tâm Hành chính & Bộ phận Một cửa CSGT Công an TP Đà Nẵng',
    quickSearchTags: [
      { label: 'Đổi GPLX hết hạn', query: 'đổi gplx' },
      { label: 'Mất bằng lái xe', query: 'mất giấy phép lái xe' },
      { label: 'Phục hồi 12 điểm', query: 'phục hồi điểm' },
      { label: 'GPLX quá hạn', query: 'quá hạn' },
      { label: 'Bằng quốc tế IDP', query: 'quốc tế' },
      { label: 'Giấy khám sức khỏe', query: 'khám sức khỏe' },
    ],
    highlightCards: [
      {
        title: 'GPLX Quá Hạn',
        description: 'Bảng phân loại 4 mốc thời gian và hướng dẫn sát hạch lại.',
        procedureSlug: 'dang-ky-sat-hach-khi-gplx-qua-han',
      },
      {
        title: 'Trừ Hết 12 Điểm',
        description: 'Quy trình kiểm tra phục hồi điểm theo Luật mới sau 06 tháng.',
        procedureSlug: 'dang-ky-kiem-tra-phuc-hoi-diem-gplx',
      },
    ],
    vnetrafficCard: {
      title: 'Kiểm tra thông tin vi phạm & điểm của GPLX',
      description: 'Tra cứu trực tiếp trên Cổng thông tin công dân VNeTraffic Bộ Công an.',
      url: 'https://congdan.vnetraffic.gov.vn/auth',
    },
    trustItems: [
      { title: '100% Căn cứ Pháp luật', subtitle: 'Luật 2024 & Thông tư BCA' },
      { title: 'Dịch vụ công trực tuyến', subtitle: 'Hồ sơ toàn trình qua VNeID' },
      { title: '02 Cơ sở tiếp nhận', subtitle: 'Thuận tiện cho công dân Đà Nẵng' },
      { title: 'Hỗ trợ hotline 24/7', subtitle: '0236.3822.345' },
    ],
  },
  home: {
    articlesKicker: 'BÀI VIẾT & THÔNG BÁO NGHIỆP VỤ BỘ CÔNG AN',
    articlesEmptyTitle: 'THÔNG TIN ĐANG ĐƯỢC CẬP NHẬT',
    articlesEmptyDesc: 'Hiện chưa có bài viết hoặc thông báo công khai mới.',
    proceduresKicker: 'DANH MỤC THỦ TỤC HÀNH CHÍNH',
    proceduresHeading: 'CÁC THỦ TỤC VỀ GIẤY PHÉP LÁI XE',
    proceduresSubtitle:
      'Chọn thủ tục bên dưới để xem hướng dẫn chi tiết hồ sơ, trình tự, lệ phí và quy định pháp luật.',
    smartCtaBadge: 'CÔNG CỤ TRA CỨU THÔNG MINH THEO TÌNH HUỐNG',
    smartCtaHeading: 'CHƯA RÕ QUY ĐỊNH ÁP DỤNG',
    smartCtaHighlight: 'CHO TRƯỜNG HỢP CỦA BẠN?',
    smartCtaDesc:
      'Sử dụng công cụ tra cứu tình huống thông minh để trả lời các câu hỏi nhanh: Bạn bị mất bằng? GPLX quá hạn? Hay bị trừ hết 12 điểm? Hệ thống sẽ tự động xác minh điều kiện pháp lý và chỉ rõ các bước cần làm.',
    smartCtaBtnWizard: 'Bắt đầu tra cứu tình huống',
    smartCtaBtnCalc: 'Tính thời gian GPLX quá hạn',
    smartCtaBtnVneTraffic: 'Kiểm tra thông tin vi phạm & điểm GPLX',
    smartCtaVneTrafficUrl: 'https://congdan.vnetraffic.gov.vn/auth',
    formsCardTitle: 'BIỂU MẪU HÀNH CHÍNH TẢI VỀ',
    formsCardBadge: 'Mẫu chuẩn Bộ Công an',
    formsCardDesc:
      'Tải về hoặc xem trước đơn đề nghị cấp mới, đổi, cấp lại, kiểm tra phục hồi điểm và đơn cấp bằng quốc tế.',
    legalCardTitle: 'CĂN CỨ PHÁP LÝ QUAN TRỌNG',
    legalCardLinkText: 'Xem tất cả',
    legalCardDesc:
      'Tra cứu toàn văn Thông tư 108/2026/TT-BCA, Thông tư 105/2026/TT-BCA và Luật Trật tự, ATGT đường bộ 2024.',
  },
  pageBanners: {
    articles: {
      badge: 'Thông tin chính thức từ Phòng CSGT Đà Nẵng',
      title: 'BÀI VIẾT &',
      titleHighlight: 'THÔNG BÁO NGHIỆP VỤ',
      description:
        'Cập nhật kịp thời các thông báo, hướng dẫn thủ tục, cảnh báo an ninh trật tự và tài liệu hướng dẫn chính thức của Phòng Cảnh sát giao thông Công an TP Đà Nẵng.',
    },
    procedures: {
      badge: 'Hệ thống thủ tục hành chính công',
      title: 'DANH MỤC',
      titleHighlight: 'THỦ TỤC GIẤY PHÉP LÁI XE',
      description:
        'Cung cấp toàn bộ nhóm thủ tục hành chính về Giấy phép lái xe thuộc thẩm quyền tiếp nhận và giải quyết của Phòng Cảnh sát giao thông Công an thành phố Đà Nẵng.',
    },
    wizard: {
      badge: 'Công cụ tương tác thông minh',
      title: 'TRA CỨU THỦ TỤC',
      titleHighlight: 'THEO TÌNH HUỐNG THỰC TẾ',
      description:
        'Chọn hoàn cảnh thực tế bạn đang gặp phải với Giấy phép lái xe để được hệ thống xác định đúng quy định pháp lý, điều kiện và trình tự nộp hồ sơ.',
    },
    legal: {
      badge: 'Kho dữ liệu văn bản quy phạm pháp luật',
      title: 'VĂN BẢN PHÁP LUẬT',
      titleHighlight: 'VỀ GIẤY PHÉP LÁI XE',
      description:
        'Hệ thống hóa toàn bộ Luật Trật tự, ATGT đường bộ 2024, Thông tư 108/2026/TT-BCA, Thông tư 105/2026/TT-BCA và các Quyết định công bố thủ tục hành chính liên quan phục vụ cán bộ và nhân dân tra cứu.',
    },
    faqs: {
      badge: 'Hỏi đáp & Hướng dẫn công dân',
      title: 'HỎI ĐÁP',
      titleHighlight: 'THỦ TỤC GIẤY PHÉP LÁI XE',
      description:
        'Tổng hợp các câu hỏi thắc mắc thường gặp nhất của nhân dân về quy định trừ điểm, phục hồi 12 điểm, sát hạch quá hạn, đổi bằng trực tuyến và thủ tục cấp lại khi bị mất.',
    },
    contact: {
      badge: 'Thông tin liên hệ & Địa điểm tiếp nhận',
      title: 'PHÒNG CẢNH SÁT GIAO THÔNG –',
      titleHighlight: 'CÔNG AN TP ĐÀ NẴNG',
      description:
        'Công dân có nhu cầu làm thủ tục trực tiếp hoặc cần giải đáp thắc mắc có thể liên hệ các điểm tiếp nhận chính thức dưới đây hoặc qua đường dây nóng trực ban 24/7.',
    },
  },
  contact: {
    civicImageUrl: '/src/assets/images/danang_civic_traffic_1794322105604.jpg',
    civicKicker: 'Vì bình yên các tuyến đường và sự hài lòng của nhân dân',
    civicCaption:
      'Công an thành phố Đà Nẵng cam kết giải quyết thủ tục hành chính công khai, minh bạch, đúng hẹn',
    branches: [
      {
        title: 'Trụ sở Phòng Cảnh sát giao thông – Cơ sở 1',
        address: 'Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng',
        role: 'Trụ sở chính chỉ đạo nghiệp vụ, tiếp công dân, tiếp nhận và giải quyết thủ tục hành chính về Giấy phép lái xe.',
        phone: '0236.3822.345',
        time: 'Thứ Hai – Thứ Sáu (Sáng: 07h30 – 11h30 | Chiều: 13h00 – 17h00) & Sáng Thứ Bảy (07h30 – 11h30)',
        isMain: true,
      },
      {
        title: 'Điểm Tiếp nhận & Giải quyết TTHC – Cơ sở 2',
        address: 'Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng',
        role: 'Tiếp nhận hồ sơ cấp đổi, cấp lại GPLX, chụp ảnh trực tiếp, đối soát dữ liệu và hướng dẫn nộp hồ sơ trực tuyến qua VNeID.',
        phone: '0236.3821.199',
        time: 'Thứ Hai – Thứ Sáu (Sáng: 07h30 – 11h30 | Chiều: 13h00 – 17h00) & Sáng Thứ Bảy (07h30 – 11h30)',
        isMain: false,
      },
    ],
    complaintTitle: 'Đường dây nóng tiếp nhận phản ánh tiêu cực, nhũng nhiễu',
    complaintDesc: 'Thanh tra Công an TP Đà Nẵng (Trực tiếp nhận 24/24)',
    complaintHotline: '0236.3821.199',
    vneTrafficLabel: 'Kiểm tra vi phạm & điểm GPLX',
    vneTrafficUrl: 'https://congdan.vnetraffic.gov.vn/auth',
    dvcLabel: 'Nộp hồ sơ trực tuyến',
    dvcUrl: 'https://dichvucong.bocongan.gov.vn',
  },
  footer: {
    orgName: 'CÔNG AN THÀNH PHỐ ĐÀ NẴNG',
    unitName: 'PHÒNG CẢNH SÁT GIAO THÔNG',
    description:
      'Cổng hướng dẫn thủ tục hành chính về Giấy phép lái xe phục vụ nhân dân, hướng dẫn chuẩn xác theo quy định của Luật Trật tự, ATGT đường bộ và các Thông tư của Bộ Công an.',
    licenseNumber: '1248/GP-CATP-CSGT',
    contentOwner: 'Phòng Cảnh sát giao thông',
    backgroundImageUrl: '/src/assets/images/danang_civic_traffic_1794322105604.jpg',
    addressesTitle: 'Địa chỉ trụ sở',
    addresses: [
      {
        label: 'Cơ sở 1:',
        address: 'Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng',
      },
      {
        label: 'Cơ sở 2:',
        address: 'Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng',
      },
    ],
    hoursTitle: 'Thời gian làm việc & Hotline',
    weekdaysLabel: 'Thứ Hai đến Thứ Sáu:',
    morningHours: 'Sáng: 07h30 – 11h30',
    afternoonHours: 'Chiều: 13h00 – 17h00',
    saturdayLabel: 'Sáng Thứ Bảy:',
    saturdayHours: 'Tiếp nhận hồ sơ: 07h30 – 11h30',
    hotline: '0236.3822.345',
    email: 'csgt.catp@danang.gov.vn',
    linksTitle: 'Liên kết cổng thông tin',
    externalLinks: [
      {
        label: 'Kiểm tra thông tin vi phạm & điểm GPLX',
        url: 'https://congdan.vnetraffic.gov.vn/auth',
        isHighlighted: true,
      },
      {
        label: 'Cổng Dịch vụ công Bộ Công an',
        url: 'https://dichvucong.bocongan.gov.vn',
        isHighlighted: false,
      },
      {
        label: 'Cổng Dịch vụ công Quốc gia',
        url: 'https://dichvucong.gov.vn',
        isHighlighted: false,
      },
    ],
    copyrightUnit: 'PHÒNG CẢNH SÁT GIAO THÔNG – CÔNG AN THÀNH PHỐ ĐÀ NẴNG',
    complianceLeft: 'Tiêu chuẩn TCVN ISO 9001:2015',
    complianceRight: 'Ứng dụng VNeID kết nối',
  },
  proceduresSection: {
    filterLabel: 'Lọc theo nhóm:',
    categoryFilters: [
      { id: 'all', label: 'Tất cả thủ tục' },
      { id: 'cap-moi', label: 'Cấp mới lần đầu' },
      { id: 'doi-gplx', label: 'Đổi GPLX' },
      { id: 'cap-lai', label: 'Cấp lại GPLX mất' },
      { id: 'phuc-hoi-diem', label: 'Phục hồi điểm' },
      { id: 'qua-han', label: 'GPLX quá hạn' },
      { id: 'quoc-te', label: 'GPLX quốc tế (IDP)' },
    ],
    noticeTitle: 'Lưu ý chung khi thực hiện thủ tục Giấy phép lái xe',
    noticeContent:
      'Lệ phí cấp mới, cấp đổi, cấp lại Giấy phép lái xe áp dụng thống nhất 115.000 VNĐ / lần. Công dân có thể nộp hồ sơ trực tuyến qua Cổng Dịch vụ công Bộ Công an hoặc trực tiếp tại Cơ sở 1 và Cơ sở 2 Phòng CSGT Công an TP Đà Nẵng.',
    cardActionText: 'Xem hướng dẫn',
    detailTabAll: 'Xem toàn bộ (9 mục)',
    detailTabDossier: '1. Điều kiện & Hồ sơ',
    detailTabSteps: '2. Cách nộp & Quy trình',
    detailTabLegal: '3. Lệ phí, Pháp lý & Hỏi đáp',
    detailHoursNote: 'Tiếp nhận giờ hành chính từ Thứ Hai đến sáng Thứ Bảy hàng tuần.',
    detailVneidNote: 'Dữ liệu được cập nhật và đồng bộ trực tiếp lên ứng dụng định danh điện tử VNeID cấp độ 2.',
    detailSupportTitle: 'Cần hỗ trợ thêm khi thực hiện thủ tục này?',
    detailSupportDesc:
      'Cán bộ Phòng Cảnh sát giao thông Công an TP Đà Nẵng sẵn sàng hướng dẫn trực tiếp qua đường dây nóng 0236.3822.345.',
  },
  wizard: {
    cases: [
      {
        id: 'cap_moi',
        badge: 'Cấp mới',
        title: 'Tôi muốn cấp Giấy phép lái xe lần đầu',
        description:
          'Chưa từng có bằng lái xe hoặc muốn đăng ký học, thi sát hạch để cấp bằng mô tô (A1, A) hoặc ô tô (B, C...).',
        targetSlug: 'cap-giay-phep-lai-xe-lan-dau',
      },
      {
        id: 'sap_het_han',
        badge: 'Đổi thông thường',
        title: 'GPLX của tôi sắp hết hạn (còn thời hạn)',
        description:
          'Bằng lái xe ô tô hoặc mô tô có thời hạn sắp đến ngày hết hạn và cần đổi sang bằng mới trước khi quá hạn.',
        targetSlug: 'doi-giay-phep-lai-xe',
      },
      {
        id: 'da_het_han',
        badge: 'Quá hạn sát hạch',
        title: 'GPLX của tôi đã hết hạn sử dụng',
        description:
          'Bằng lái xe đã qua ngày hết hạn. Cần tính toán thời gian quá hạn để xác định nghĩa vụ sát hạch lại lý thuyết hoặc thực hành.',
        isOverdueCalculator: true,
      },
      {
        id: 'bi_mat',
        badge: 'Cấp lại bằng mất',
        title: 'Tôi bị mất Giấy phép lái xe',
        description:
          'Bị đánh rơi, mất cắp hoặc thất lạc bằng lái xe và cần làm thủ tục tra cứu xác minh để được cấp lại.',
        targetSlug: 'cap-lai-giay-phep-lai-xe-bi-mat',
      },
      {
        id: 'bi_hong',
        badge: 'Đổi do hư hỏng',
        title: 'GPLX của tôi bị hỏng, rách nát, mờ số',
        description:
          'Bằng lái bị ố nhòe, gãy nứt, bong tróc hoặc thay đổi thông tin Căn cước công dân cần đổi sang phôi thẻ mới.',
        targetSlug: 'doi-giay-phep-lai-xe',
      },
      {
        id: 'tru_het_diem',
        badge: 'Luật mới 2024',
        title: 'GPLX của tôi bị trừ hết 12 điểm',
        description:
          'Bị trừ hết 12 điểm do vi phạm giao thông và muốn tìm hiểu điều kiện, thời gian sau 06 tháng để đăng ký kiểm tra phục hồi điểm.',
        targetSlug: 'dang-ky-kiem-tra-phuc-hoi-diem-gplx',
      },
      {
        id: 'gplx_quoc_te',
        badge: 'Công ước Vienna',
        title: 'Tôi muốn làm Giấy phép lái xe quốc tế (IDP)',
        description:
          'Đã có bằng lái xe Việt Nam bằng thẻ PET và muốn cấp IDP để lái xe hợp pháp tại hơn 85 quốc gia thành viên Công ước Vienna 1968.',
        targetSlug: 'cap-giay-phep-lai-xe-quoc-te',
      },
      {
        id: 'doi_quoc_te',
        badge: 'Bằng nước ngoài',
        title: 'Tôi muốn đổi bằng lái xe nước ngoài sang bằng Việt Nam',
        description:
          'Người nước ngoài hoặc người Việt Nam có bằng lái xe do cơ quan có thẩm quyền nước ngoài cấp muốn đổi để lái xe tại Việt Nam.',
        targetSlug: 'doi-giay-phep-lai-xe',
      },
    ],
    overdueTool: {
      badge: 'Công cụ tính pháp lý trực tuyến',
      title: 'TÍNH TOÁN THỜI GIAN GPLX QUÁ HẠN',
      titleHighlight: '& HƯỚNG DẪN SÁT HẠCH',
      description:
        'Nhập ngày hết hạn ghi trên Giấy phép lái xe để hệ thống tự động xác định chính xác số ngày quá hạn và đưa ra phán quyết quy định pháp luật tương ứng theo Thông tư số 108/2026/TT-BCA của Bộ Công an.',
      tableTitle: 'BẢNG PHÂN LOẠI 4 MỐC THỜI GIAN GPLX QUÁ HẠN THEO LUẬT MỚI',
      legalDisclaimer:
        'Người tham gia sát hạch lại do GPLX quá hạn không phải học lại toàn bộ chương trình đào tạo nếu có tên trong cơ sở dữ liệu quản lý GPLX toàn quốc của Cục Cảnh sát giao thông hoặc có hồ sơ gốc hợp lệ. Hồ sơ sẽ được đối chiếu tình trạng xử lý vi phạm trật tự ATGT trên toàn quốc trước khi xếp lịch sát hạch.',
      tiers: [
        {
          key: 'valid',
          timeframe: '1. Chưa quá hạn',
          status: 'Còn giá trị hiệu lực',
          exam: 'Không phải sát hạch',
          procedureName: 'Đổi GPLX định kỳ',
          legalBase: 'Điều 62 Luật Trật tự, an toàn giao thông đường bộ 2024; Điều 20 Thông tư 108/2026/TT-BCA',
          title: 'Giấy phép lái xe CHƯA QUÁ HẠN (Còn giá trị sử dụng)',
          description:
            'GPLX của bạn vẫn còn hiệu lực sử dụng. Bạn được đổi GPLX bình thường mà không phải tham dự bất kỳ kỳ sát hạch nào.',
          requirement: 'Đổi GPLX theo hạn sử dụng thông thường',
          examRequired: 'Không phải sát hạch',
          fee: '115.000 VNĐ / lần',
          dossier: [
            'Đơn đề nghị đổi GPLX',
            'Giấy khám sức khỏe người lái xe (trong 06 tháng)',
            'Bản sao GPLX hiện tại',
            'Thẻ Căn cước / CCCD',
          ],
          targetSlug: 'doi-giay-phep-lai-xe',
        },
        {
          key: 'under_30_days',
          timeframe: '2. Dưới 30 ngày',
          status: 'Quá hạn từ 01 đến 29 ngày',
          exam: 'Không phải sát hạch (Được giải quyết cấp đổi bình thường)',
          procedureName: 'Đổi GPLX quá hạn ngắn',
          legalBase: 'Điều 25 Thông tư 108/2026/TT-BCA và Thông tư 105/2026/TT-BCA',
          title: 'GPLX Quá hạn DƯỚI 30 NGÀY',
          description:
            'Theo quy định pháp luật hiện hành, trường hợp quá hạn dưới 30 ngày vẫn được xem xét cấp đổi bình thường mà KHÔNG PHẢI SÁT HẠCH LẠI.',
          requirement: 'Làm thủ tục đổi GPLX ngay để tránh bị quá 30 ngày',
          examRequired: 'Miễn sát hạch (Không phải thi lại lý thuyết hoặc thực hành)',
          fee: '115.000 VNĐ / lần',
          dossier: [
            'Đơn đề nghị đổi GPLX',
            'Giấy khám sức khỏe người lái xe có kết luận đủ điều kiện',
            'Bản sao GPLX quá hạn',
            'Thẻ Căn cước / CCCD',
          ],
          targetSlug: 'doi-giay-phep-lai-xe',
        },
        {
          key: '30_days_to_1_year',
          timeframe: '3. Từ 30 ngày đến < 01 năm',
          status: 'Quá hạn từ 30 ngày đến 364 ngày',
          exam: 'Sát hạch lại LÝ THUYẾT (Miễn thi thực hành)',
          procedureName: 'Sát hạch lý thuyết phục hồi',
          legalBase: 'Điều 25 Thông tư 108/2026/TT-BCA; Điều 14 Thông tư 105/2026/TT-BCA',
          title: 'GPLX Quá hạn TỪ 30 NGÀY ĐẾN DƯỚI 01 NĂM',
          description:
            'GPLX của bạn đã hết hạn trong khoảng từ đủ 30 ngày đến dưới 01 năm. BẮT BUỘC PHẢI THAM DỰ KỲ SÁT HẠCH LẠI PHẦN LÝ THUYẾT để được cấp lại GPLX mới.',
          requirement: 'Đăng ký dự sát hạch lại nội dung Lý thuyết',
          examRequired: 'Bắt buộc Sát hạch lại Lý thuyết (Miễn thi thực hành)',
          fee: '115.000 VNĐ / lần (lệ phí cấp GPLX)',
          dossier: [
            'Đơn đề nghị sát hạch lại GPLX quá hạn (theo Mẫu 05)',
            'Giấy khám sức khỏe của người lái xe (bắt buộc)',
            'Bản sao GPLX quá hạn kèm bản chính đối chiếu',
            'Hồ sơ gốc lái xe (nếu còn)',
            'Bản sao thẻ Căn cước / CCCD',
          ],
          targetSlug: 'dang-ky-sat-hach-khi-gplx-qua-han',
        },
        {
          key: 'over_1_year',
          timeframe: '4. Từ 01 năm trở lên',
          status: 'Quá hạn từ 365 ngày trở lên',
          exam: 'Sát hạch lại CẢ LÝ THUYẾT VÀ THỰC HÀNH LÁI XE (hình + đường trường)',
          procedureName: 'Sát hạch lại toàn bộ',
          legalBase: 'Điều 25 Thông tư 108/2026/TT-BCA; Điều 14 Thông tư 105/2026/TT-BCA',
          title: 'GPLX Quá hạn TỪ 01 NĂM TRỞ LÊN',
          description:
            'GPLX của bạn đã quá hạn từ đủ 01 năm trở lên. BẮT BUỘC PHẢI DỰ SÁT HẠCH LẠI CẢ LÝ THUYẾT VÀ THỰC HÀNH LÁI XE (trong hình và trên đường). Không bắt buộc phải học lại từ đầu nếu còn hồ sơ dữ liệu quản lý.',
          requirement: 'Đăng ký dự sát hạch toàn phần (Lý thuyết + Thực hành lái xe)',
          examRequired: 'Sát hạch lại toàn bộ: Lý thuyết + Mô phỏng + Thực hành hình + Thực hành đường trường',
          fee: '115.000 VNĐ / lần (lệ phí cấp GPLX)',
          dossier: [
            'Đơn đề nghị dự sát hạch lại GPLX (theo Mẫu 05)',
            'Giấy khám sức khỏe người lái xe do cơ sở y tế cấp',
            'Bản sao GPLX quá hạn',
            'Hồ sơ gốc đào tạo lái xe (nếu có)',
            'Thẻ Căn cước / CCCD',
          ],
          targetSlug: 'dang-ky-sat-hach-khi-gplx-qua-han',
        },
      ],
    },
  },
  extraPages: {
    faqFormKicker: 'Gửi câu hỏi / thắc mắc tới CSGT Đà Nẵng',
    faqFormHeading: 'CHƯA TÌM THẤY CÂU TRẢ LỜI CHO TRƯỜNG HỢP CỦA BẠN?',
    faqFormDesc:
      'Vui lòng điền thông tin và nội dung vướng mắc. Cán bộ trực ban Phòng Cảnh sát giao thông Công an TP Đà Nẵng sẽ tiếp nhận và phản hồi giải đáp.',
    faqFormPrivacy:
      'Thông tin được bảo mật theo quy định tiếp nhận giải quyết kiến nghị của Công an nhân dân.',
    searchPlaceholder: 'Tìm theo tên thủ tục, từ khóa, hồ sơ, điều kiện, căn cứ pháp lý...',
    searchFooterText: 'Tìm kiếm dữ liệu chính thức Phòng CSGT Công an TP Đà Nẵng',
  },
};

export function mergePortalConfig(raw?: Partial<PortalConfig> | null): PortalConfig {
  const input = raw || {};
  return {
    header: {
      ...DEFAULT_PORTAL_CONFIG.header,
      ...(input.header || {}),
      navLabels: {
        ...DEFAULT_PORTAL_CONFIG.header.navLabels,
        ...(input.header?.navLabels || {}),
      },
    },
    banner: {
      ...DEFAULT_PORTAL_CONFIG.banner,
      ...(input.banner || {}),
      quickSearchTags:
        Array.isArray(input.banner?.quickSearchTags)
          ? input.banner!.quickSearchTags
          : DEFAULT_PORTAL_CONFIG.banner.quickSearchTags,
      highlightCards:
        Array.isArray(input.banner?.highlightCards)
          ? input.banner!.highlightCards
          : DEFAULT_PORTAL_CONFIG.banner.highlightCards,
      vnetrafficCard: {
        ...DEFAULT_PORTAL_CONFIG.banner.vnetrafficCard,
        ...(input.banner?.vnetrafficCard || {}),
      },
      trustItems:
        Array.isArray(input.banner?.trustItems)
          ? input.banner!.trustItems
          : DEFAULT_PORTAL_CONFIG.banner.trustItems,
    },
    home: {
      ...DEFAULT_PORTAL_CONFIG.home,
      ...(input.home || {}),
    },
    pageBanners: {
      articles: {
        ...DEFAULT_PORTAL_CONFIG.pageBanners.articles,
        ...(input.pageBanners?.articles || {}),
      },
      procedures: {
        ...DEFAULT_PORTAL_CONFIG.pageBanners.procedures,
        ...(input.pageBanners?.procedures || {}),
      },
      wizard: {
        ...DEFAULT_PORTAL_CONFIG.pageBanners.wizard,
        ...(input.pageBanners?.wizard || {}),
      },
      legal: {
        ...DEFAULT_PORTAL_CONFIG.pageBanners.legal,
        ...(input.pageBanners?.legal || {}),
      },
      faqs: {
        ...DEFAULT_PORTAL_CONFIG.pageBanners.faqs,
        ...(input.pageBanners?.faqs || {}),
      },
      contact: {
        ...DEFAULT_PORTAL_CONFIG.pageBanners.contact,
        ...(input.pageBanners?.contact || {}),
      },
    },
    proceduresSection: {
      ...DEFAULT_PORTAL_CONFIG.proceduresSection,
      ...(input.proceduresSection || {}),
      categoryFilters:
        Array.isArray(input.proceduresSection?.categoryFilters)
          ? input.proceduresSection!.categoryFilters
          : DEFAULT_PORTAL_CONFIG.proceduresSection.categoryFilters,
    },
    wizard: {
      cases:
        Array.isArray(input.wizard?.cases)
          ? input.wizard!.cases
          : DEFAULT_PORTAL_CONFIG.wizard.cases,
      overdueTool: {
        ...DEFAULT_PORTAL_CONFIG.wizard.overdueTool,
        ...(input.wizard?.overdueTool || {}),
        tiers:
          Array.isArray(input.wizard?.overdueTool?.tiers)
            ? input.wizard!.overdueTool!.tiers
            : DEFAULT_PORTAL_CONFIG.wizard.overdueTool.tiers,
      },
    },
    extraPages: {
      ...DEFAULT_PORTAL_CONFIG.extraPages,
      ...(input.extraPages || {}),
    },
    contact: {
      ...DEFAULT_PORTAL_CONFIG.contact,
      ...(input.contact || {}),
      branches:
        Array.isArray(input.contact?.branches)
          ? input.contact!.branches
          : DEFAULT_PORTAL_CONFIG.contact.branches,
    },
    footer: {
      ...DEFAULT_PORTAL_CONFIG.footer,
      ...(input.footer || {}),
      addresses:
        Array.isArray(input.footer?.addresses)
          ? input.footer!.addresses
          : DEFAULT_PORTAL_CONFIG.footer.addresses,
      externalLinks:
        Array.isArray(input.footer?.externalLinks)
          ? input.footer!.externalLinks
          : DEFAULT_PORTAL_CONFIG.footer.externalLinks,
    },
  };
}
