import type { Procedure } from '../types/index.ts';

export const INITIAL_PROCEDURES: Procedure[] = [
  {
    id: 'gplx-01',
    slug: 'cap-giay-phep-lai-xe-lan-dau',
    code: '1.002845.000.00.00.H14',
    title: 'Cấp giấy phép lái xe lần đầu',
    shortDescription: 'Hướng dẫn thủ tục đăng ký học, sát hạch và cấp giấy phép lái xe lần đầu cho các hạng xe mô tô (A1, A, B1) và ô tô (B, C1, C...).',
    category: 'cap-moi',
    categoryLabel: 'Cấp mới GPLX',
    targetAudience: [
      'Công dân Việt Nam đủ từ 18 tuổi trở lên (hạng A1, A, B1, B, C1), đủ 21 tuổi trở lên (hạng C), đủ 24 tuổi (hạng D1, D2), đủ 27 tuổi (hạng D) tính đến ngày dự sát hạch.',
      'Người nước ngoài được phép cư trú hoặc đang làm việc, học tập hợp pháp tại Việt Nam.',
      'Đáp ứng đủ tiêu chuẩn sức khỏe theo quy định hiện hành.'
    ],
    conditions: [
      'Độ tuổi: Đủ tuổi theo quy định tại Điều 59 Luật Trật tự, an toàn giao thông đường bộ 2024 (hạng A1, A, B1 là mô tô; B, C1, C, D1, D2, D là ô tô).',
      'Sức khỏe: Có Giấy khám sức khỏe của người lái xe do cơ sở y tế có thẩm quyền cấp còn giá trị (khuyến khích bản điện tử liên thông trên Cổng dịch vụ công hoặc bản giấy có dấu giáp lai).',
      'Trình độ học vấn: Tốt nghiệp THCS trở lên đối với người học nâng hạng D1, D2, D.',
      'Đã hoàn thành khóa đào tạo lái xe tại cơ sở đào tạo được cấp phép và có chứng chỉ sơ cấp/giấy xác nhận hoàn thành chương trình đào tạo.',
      'Không thuộc trường hợp vi phạm trật tự, an toàn giao thông đường bộ chưa thực hiện xong việc xử lý vi phạm hành chính.'
    ],
    dossier: [
      {
        id: 'd1-1',
        name: 'Thông tin kê khai đề nghị sát hạch cấp GPLX (khai trực tuyến qua VNeID / Cổng DVC quốc gia hoặc mẫu Phụ lục VII)',
        isOriginal: true,
        isCopy: false,
        note: 'Ưu tiên nộp hồ sơ điện tử trước kỳ sát hạch ít nhất 07 ngày làm việc'
      },
      {
        id: 'd1-2',
        name: 'Thẻ Căn cước / CCCD / Hộ chiếu còn thời hạn',
        isOriginal: false,
        isCopy: true,
        note: 'Đối với người nước ngoài: Hộ chiếu còn hạn và thẻ tạm trú/thường trú'
      },
      {
        id: 'd1-3',
        name: 'Giấy khám sức khỏe của người lái xe do cơ sở y tế có thẩm quyền cấp',
        isOriginal: true,
        isCopy: false,
        note: 'Khuyến khích sử dụng giấy KSK điện tử liên thông'
      },
      {
        id: 'd1-4',
        name: 'Chứng chỉ sơ cấp hoặc giấy xác nhận hoàn thành khóa đào tạo lái xe',
        isOriginal: true,
        isCopy: false,
        note: 'Do cơ sở đào tạo tiếp nhận và chuyển giao'
      },
      {
        id: 'd1-5',
        name: '02 ảnh màu cỡ 3x4 cm nền xanh (chụp không quá 06 tháng)',
        isOriginal: true,
        isCopy: false,
        note: 'Nộp trực tuyến tải ảnh chân dung số đạt chuẩn'
      }
    ],
    dossierCount: '01 bộ hồ sơ',
    executionMethod: {
      online: 'Đăng ký hồ sơ đề nghị sát hạch qua Cổng Dịch vụ công quốc gia, ứng dụng VNeID hoặc ứng dụng của lực lượng Công an nhân dân (ít nhất 07 ngày làm việc trước kỳ thi).',
      inPerson: 'Nộp tại Cơ sở đào tạo lái xe liên kết hoặc Bộ phận tiếp nhận và trả kết quả Phòng Cảnh sát giao thông - Công an TP Đà Nẵng.',
      postal: 'Đăng ký nhận GPLX vật lý tại nhà sau khi đạt sát hạch.'
    },
    receptionPlace: [
      'Cơ sở 1 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng.',
      'Cơ sở 2 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng.',
      'Các Trung tâm đào tạo và sát hạch lái xe được ủy quyền phối hợp tiếp nhận hồ sơ ban đầu.'
    ],
    steps: [
      {
        step: 1,
        title: 'Đăng ký và hoàn thành khóa đào tạo',
        description: 'Người có nhu cầu học lý thuyết pháp luật trật tự ATGT đường bộ và thực hành lái xe đủ số giờ, số km quy định (nội dung mô phỏng vẫn được thực hiện trong chương trình đào tạo).',
        department: 'Cơ sở đào tạo lái xe',
        duration: 'Theo khóa học'
      },
      {
        step: 2,
        title: 'Lập danh sách và thông báo lịch thi',
        description: 'Hồ sơ điện tử gửi trước ít nhất 07 ngày làm việc. Phòng CSGT thẩm tra, báo cáo Cục CSGT quyết định tổ chức kỳ sát hạch và thông báo lịch thi cho trung tâm, thí sinh trước ít nhất 02 ngày làm việc.',
        department: 'Phòng CSGT Công an TP Đà Nẵng',
        duration: 'Trước ít nhất 02 ngày làm việc'
      },
      {
        step: 3,
        title: 'Tham gia kỳ sát hạch tuần tự bắt buộc',
        description: 'Đã bỏ bài thi mô phỏng trong kỳ sát hạch ô tô. Thí sinh phải đạt phần trước mới được thi phần sau:\n+ Hạng A1, A, B1: Lý thuyết → Bài sát hạch số 1 → Bài sát hạch số 2.\n+ Hạng B, C1, C, D1, D2, D và các hạng E: Lý thuyết → Thực hành trong hình → Thực hành trên đường.',
        department: 'Trung tâm sát hạch / Hội đồng sát hạch',
        duration: '01 ngày'
      },
      {
        step: 4,
        title: 'Công nhận trúng tuyển, tích hợp điện tử và in GPLX',
        description: 'Dữ liệu GPLX điện tử được tích hợp lên VNeID mức 2 sau khoảng 2 giờ kể từ khi đạt sát hạch. Cơ quan Công an ra quyết định công nhận kết quả và in phôi thẻ PET.',
        department: 'Phòng CSGT Công an TP Đà Nẵng',
        duration: 'Tích hợp VNeID sau khoảng 2 giờ'
      },
      {
        step: 5,
        title: 'Trả kết quả giấy phép lái xe',
        description: 'Người trúng tuyển nhận GPLX vật lý trong 3,5 ngày làm việc trực tiếp tại Bộ phận Một cửa hoặc qua bưu điện.',
        department: 'Bộ phận Trả kết quả / Bưu điện',
        duration: '3,5 ngày làm việc'
      }
    ],
    processingTime: '3,5 ngày làm việc trả GPLX vật lý (tích hợp VNeID mức 2 sau khoảng 2 giờ khi đạt sát hạch).',
    fee: {
      amount: '115.000 VNĐ / lần cấp (phí sát hạch thu riêng)',
      unit: 'VNĐ / lần cấp',
      note: 'Lệ phí cấp GPLX: 115.000 VNĐ / lần (chưa bao gồm phí sát hạch lý thuyết và thực hành thu riêng theo hạng xe).',
      legalBasis: 'Thông tư 154/2025/TT-BTC của Bộ Tài chính (đối chiếu biểu phí hiện hành tại nơi tiếp nhận).'
    },
    result: 'Giấy phép lái xe quốc gia bằng vật liệu PET có mã QR và dữ liệu tích hợp VNeID (sau khoảng 2 giờ khi đạt sát hạch).',
    legalBases: [
      {
        documentName: 'Luật Trật tự, an toàn giao thông đường bộ',
        documentNumber: 'Số 36/2024/QH15 (sửa đổi bởi Luật số 118/2025/QH15)',
        article: 'Điều 57, Điều 59, Điều 60, Điều 61',
        effectiveDate: '01/01/2025'
      },
      {
        documentName: 'Thông tư của Bộ Công an quy định về sát hạch, cấp, đổi, cấp lại, thu hồi, sử dụng GPLX',
        documentNumber: 'Thông tư số 108/2026/TT-BCA',
        article: 'Quy định về sát hạch, cấp, đổi, cấp lại, thu hồi, sử dụng GPLX',
        effectiveDate: '01/07/2026'
      },
      {
        documentName: 'Thông tư của Bộ Tài chính quy định mức thu phí, lệ phí',
        documentNumber: 'Thông tư số 154/2025/TT-BTC',
        article: 'Biểu mức thu phí, lệ phí (đối chiếu hiệu lực mới nhất)',
        effectiveDate: 'Đối chiếu hiệu lực mới nhất'
      }
    ],
    forms: [],
    faqs: [
      {
        question: 'Bao nhiêu tuổi thì được thi bằng lái xe máy A1 và ô tô hạng B?',
        answer: 'Theo quy định của Luật Trật tự, an toàn giao thông đường bộ 2024, công dân đủ từ 18 tuổi trở lên tính đến ngày dự sát hạch được quyền đăng ký sát hạch lái xe mô tô hạng A1, A, B1 và xe ô tô hạng B, C1.'
      },
      {
        question: 'Nếu thi trượt phần thi thực hành thì có phải thi lại lý thuyết không?',
        answer: 'Thí sinh đạt phần sát hạch lý thuyết nhưng không đạt phần thi thực hành sẽ được bảo lưu kết quả lý thuyết trong thời hạn 01 năm kể từ ngày đạt kết quả.'
      }
    ],
    extraSections: [
      {
        id: 'roadmap-2027',
        title: 'Lưu ý lộ trình sắp tới',
        content: '• Từ 01/01/2027: Áp dụng xác thực, nhận diện thí sinh bằng thiết bị, phần mềm ứng dụng định danh và xác thực điện tử.\n• Từ 01/03/2027: Áp dụng bộ câu hỏi lý thuyết tăng số lượng câu và đường trường ô tô tối thiểu 5 km với 12 bài sát hạch.'
      }
    ],
    onlineServiceUrl: 'https://dichvucong.bocongan.gov.vn',
    isOfficial: true,
    lastUpdated: '24/12/2026',
    statusBadge: 'Áp dụng Thông tư 108/2026/TT-BCA'
  },
  {
    id: 'gplx-02',
    slug: 'doi-giay-phep-lai-xe',
    code: '1.002846.000.00.00.H14',
    title: 'Đổi giấy phép lái xe',
    shortDescription: 'Thủ tục đổi GPLX khi bị hư hỏng, thay đổi thông tin cá nhân (CCCD, địa chỉ), đổi theo định kỳ thời hạn, gộp GPLX, đổi GPLX do nước ngoài cấp, đổi GPLX quân sự, Công an.',
    category: 'doi-gplx',
    categoryLabel: 'Đổi GPLX',
    targetAudience: [
      'Người có GPLX sắp hết hạn hoặc còn thời hạn sử dụng có nhu cầu đổi sang mẫu thẻ PET mới, hoặc gộp GPLX không thời hạn với có thời hạn.',
      'Người có GPLX bị hư hỏng, mờ số, rách nát không còn nhận diện rõ ràng.',
      'Người có thay đổi thông tin cá nhân (họ tên, ngày sinh, số Căn cước/CCCD, nơi cư trú) so với thông tin ghi trên GPLX.',
      'Người nước ngoài, người Việt Nam định cư ở nước ngoài có GPLX quốc gia nước ngoài còn giá trị sử dụng có nhu cầu lái xe tại Việt Nam.',
      'Sĩ quan, hạ sĩ quan, chiến sĩ Quân đội, Công an có GPLX quân sự, Công an khi thôi phục vụ hoặc chuyển ngành được phép đổi sang GPLX dân sự.'
    ],
    conditions: [
      'GPLX phải có trong hệ thống thông tin quản lý giấy phép lái xe.',
      'GPLX còn thời hạn sử dụng (riêng GPLX ô tô quá hạn dưới 30 ngày vẫn được đổi, không phải thi lại lý thuyết; quá hạn từ đủ 30 ngày trở lên phải sát hạch lại theo quy định).',
      'Không đang trong thời gian bị tước quyền sử dụng GPLX, bị trừ hết 12 điểm chưa kiểm tra phục hồi, hoặc chưa hoàn thành việc xử lý vi phạm hành chính về trật tự, an toàn giao thông đường bộ.',
      'Có Giấy khám sức khỏe người lái xe (đối với đổi GPLX ô tô; GPLX mô tô A1, A, B1 được miễn nếu đổi do hư hỏng hoặc thay đổi thông tin cá nhân).'
    ],
    dossier: [
      {
        id: 'd2-1',
        name: 'Khai báo thông tin đề nghị đổi GPLX trực tuyến qua VNeID / Cổng DVC quốc gia',
        isOriginal: true,
        isCopy: false,
        note: 'Thực hiện điện tử, không yêu cầu nộp đơn giấy khi nộp online'
      },
      {
        id: 'd2-2',
        name: 'Giấy khám sức khỏe của người lái xe do cơ sở y tế có thẩm quyền cấp',
        isOriginal: true,
        isCopy: false,
        note: 'Khuyến khích giấy KSK điện tử liên thông (bản giấy dùng khi bản điện tử lỗi kỹ thuật)'
      },
      {
        id: 'd2-3',
        name: 'GPLX đang sử dụng',
        isOriginal: false,
        isCopy: true,
        note: 'Kèm bản chính đối chiếu khi nộp trực tiếp. Với GPLX nước ngoài: kèm bản dịch công chứng tiếng Việt hợp lệ'
      },
      {
        id: 'd2-4',
        name: 'Thẻ Căn cước / CCCD / Hộ chiếu còn thời hạn',
        isOriginal: false,
        isCopy: true,
        note: 'Hệ thống tự động tra cứu xác thực qua CSDL quốc gia về dân cư khi nộp online'
      },
      {
        id: 'd2-5',
        name: 'Hồ sơ quân sự / Công an (chỉ áp dụng khi đổi GPLX quân đội, Công an)',
        isOriginal: true,
        isCopy: false,
        note: 'Quyết định ra quân, chuyển ngành hoặc giấy chứng nhận công tác'
      }
    ],
    dossierCount: '01 bộ hồ sơ',
    executionMethod: {
      online: 'Nộp hồ sơ toàn trình trên VNeID mức 2 hoặc Cổng Dịch vụ công quốc gia (nhận kết quả tại nhà qua bưu điện).',
      inPerson: 'Nộp tại Bộ phận Một cửa Phòng Cảnh sát giao thông Công an TP Đà Nẵng.',
      postal: 'Đăng ký trả kết quả qua bưu chính công ích theo yêu cầu.'
    },
    receptionPlace: [
      'Cơ sở 1 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng.',
      'Cơ sở 2 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng.'
    ],
    steps: [
      {
        step: 1,
        title: 'Chuẩn bị hồ sơ và giấy khám sức khỏe',
        description: 'Công dân khám sức khỏe người lái xe tại cơ sở y tế đủ điều kiện và lấy mã Giấy khám sức khỏe điện tử liên thông.',
        department: 'Cơ sở y tế có thẩm quyền',
        duration: '01 buổi'
      },
      {
        step: 2,
        title: 'Nộp hồ sơ trực tuyến hoặc trực tiếp',
        description: 'Đăng nhập VNeID mức 2 / Cổng DVC quốc gia, điền thông tin đề nghị đổi GPLX, đính kèm ảnh chân dung và mã giấy KSK; hoặc nộp trực tiếp tại Bộ phận Một cửa.',
        department: 'Cổng DVC / Phòng CSGT Đà Nẵng',
        duration: '15 - 30 phút'
      },
      {
        step: 3,
        title: 'Kiểm tra, thẩm định hồ sơ',
        description: 'Cán bộ tra cứu dữ liệu GPLX cũ, kiểm tra tình trạng vi phạm hành chính về giao thông, điểm GPLX và tình trạng tước quyền sử dụng.',
        department: 'Đội sát hạch cấp GPLX cơ giới đường bộ - Phòng CSGT',
        duration: 'Trong ngày làm việc'
      },
      {
        step: 4,
        title: 'Nộp lệ phí',
        description: 'Nộp 115.000 VNĐ/lần khi nộp trực tiếp; miễn lệ phí (0 VNĐ) nếu nộp trực tuyến qua VNeID mức 2 từ 15/8/2026 đến 28/02/2027.',
        department: 'Hệ thống thanh toán trực tuyến / trực tiếp',
        duration: 'Ngay khi có thông báo'
      },
      {
        step: 5,
        title: 'Tích hợp điện tử, in phôi PET và trả kết quả',
        description: 'Dữ liệu điện tử tích hợp lên VNeID trong 1 ngày. GPLX vật lý bằng phôi PET được in và trả trong 2,5 ngày làm việc trực tiếp hoặc qua bưu điện.',
        department: 'Phòng CSGT và Đơn vị Bưu chính',
        duration: '2,5 ngày làm việc'
      }
    ],
    processingTime: '2,5 ngày làm việc (tích hợp dữ liệu điện tử trong 1 ngày)',
    fee: {
      amount: '115.000 VNĐ / lần (0 VNĐ khi nộp online qua VNeID mức 2 đến 28/02/2027)',
      unit: 'VNĐ / lần cấp đổi',
      note: 'Nộp trực tiếp: 115.000 VNĐ / lần cấp đổi. Nộp điện tử qua tài khoản VNeID mức 2 (15/8/2026 – 28/02/2027): 0 VNĐ (miễn lệ phí).',
      legalBasis: 'Thông tư số 154/2025/TT-BTC và Thông tư số 117/2026/TT-BTC của Bộ Tài chính (đối chiếu hiệu lực mới nhất).'
    },
    result: 'Giấy phép lái xe mới bằng vật liệu PET có mã QR và đồng bộ dữ liệu số trên VNeID.',
    legalBases: [
      {
        documentName: 'Luật Trật tự, an toàn giao thông đường bộ',
        documentNumber: 'Số 36/2024/QH15 (sửa đổi bởi Luật số 118/2025/QH15)',
        article: 'Điều 62',
        effectiveDate: '01/01/2025'
      },
      {
        documentName: 'Thông tư của Bộ Công an quy định về sát hạch, cấp, đổi, cấp lại, thu hồi, sử dụng GPLX và GPLX quốc tế',
        documentNumber: 'Thông tư số 108/2026/TT-BCA',
        article: 'Quy định về sát hạch, cấp, đổi, cấp lại, thu hồi, sử dụng GPLX',
        effectiveDate: '01/07/2026'
      },
      {
        documentName: 'Thông tư của Bộ Tài chính quy định mức thu và miễn lệ phí trực tuyến',
        documentNumber: 'Thông tư số 154/2025/TT-BTC & Thông tư số 117/2026/TT-BTC',
        article: 'Biểu mức thu và miễn lệ phí trực tuyến',
        effectiveDate: 'Đối chiếu hiệu lực mới nhất'
      }
    ],
    forms: [],
    faqs: [
      {
        question: 'GPLX còn thời hạn bao lâu thì nên làm thủ tục đổi?',
        answer: 'Người dân nên chủ động nộp hồ sơ đổi GPLX trước ngày hết hạn khoảng 01 tháng để bảo đảm không bị gián đoạn quyền lái xe và không bị xử phạt khi tham gia giao thông.'
      },
      {
        question: 'Đổi GPLX trực tuyến thì có bị giữ lại bằng lái xe cũ không?',
        answer: 'Không. Khi nộp hồ sơ trực tuyến, bạn vẫn giữ và sử dụng GPLX cũ cho đến khi nhận được GPLX mới qua đường bưu điện (sau đó thực hiện cắt góc/hủy giá trị sử dụng theo hướng dẫn).'
      }
    ],
    onlineServiceUrl: 'https://dichvucong.bocongan.gov.vn',
    isOfficial: true,
    lastUpdated: '24/12/2026',
    statusBadge: 'Áp dụng Thông tư 108/2026/TT-BCA'
  },
  {
    id: 'gplx-03',
    slug: 'cap-lai-giay-phep-lai-xe-bi-mat',
    code: '1.002847.000.00.00.H14',
    title: 'Cấp lại giấy phép lái xe bị mất',
    shortDescription: 'Quy trình thẩm tra, xác minh và cấp lại GPLX bị mất (còn hạn hoặc đã hết hạn, còn dữ liệu quản lý trên hệ thống; phân biệt rõ với trường hợp phải sát hạch lại do quá hạn).',
    category: 'cap-lai',
    categoryLabel: 'Cấp lại GPLX mất',
    targetAudience: [
      'Người bị mất Giấy phép lái xe còn thời hạn sử dụng hoặc thuộc diện được cấp lại theo quy định.',
      'Người bị mất Giấy phép lái xe nhưng thông tin đã có trên hệ thống dữ liệu quản lý GPLX.',
      'Người bị mất GPLX kèm theo thay đổi thông tin cá nhân (số Căn cước/CCCD, nơi cư trú).'
    ],
    conditions: [
      'GPLX bị mất phải còn dữ liệu quản lý hợp lệ trên hệ thống của cơ quan Công an.',
      'Không đang trong thời gian bị tạm giữ, tước quyền sử dụng GPLX, bị trừ hết 12 điểm chưa phục hồi, hoặc chưa hoàn thành việc xử lý vi phạm hành chính về trật tự, an toàn giao thông đường bộ.',
      'Đối với GPLX ô tô bị mất: còn hạn hoặc quá hạn dưới 30 ngày được cấp lại không phải sát hạch; quá hạn từ đủ 30 ngày đến dưới 01 năm phải sát hạch lại lý thuyết; quá hạn từ đủ 01 năm trở lên phải sát hạch lại lý thuyết, thực hành trong hình và trên đường.'
    ],
    dossier: [
      {
        id: 'd3-1',
        name: 'Thông tin khai báo mất và đề nghị cấp lại GPLX trên Cổng DVC / VNeID (hoặc tại quầy)',
        isOriginal: true,
        isCopy: false,
        note: 'Thực hiện điện tử khi nộp online; hệ thống tự đối soát dữ liệu vi phạm'
      },
      {
        id: 'd3-2',
        name: 'Giấy khám sức khỏe của người lái xe còn giá trị sử dụng',
        isOriginal: true,
        isCopy: false,
        note: 'Áp dụng cho GPLX ô tô hoặc trường hợp sát hạch lại (khuyến khích bản điện tử liên thông)'
      },
      {
        id: 'd3-3',
        name: 'Thẻ Căn cước / CCCD / Hộ chiếu còn thời hạn',
        isOriginal: false,
        isCopy: true,
        note: 'Mang theo bản chính để đối chiếu khi nộp trực tiếp'
      },
      {
        id: 'd3-4',
        name: 'Hồ sơ gốc hoặc giấy tờ chứng minh thông tin cá nhân (nếu có sai lệch)',
        isOriginal: true,
        isCopy: false,
        note: 'Chỉ dùng khi cần đối chiếu xác minh thông tin chưa khớp trên hệ thống'
      }
    ],
    dossierCount: '01 bộ hồ sơ',
    executionMethod: {
      online: 'Nộp hồ sơ trực tuyến qua VNeID mức 2 hoặc Cổng Dịch vụ công quốc gia.',
      inPerson: 'Nộp tại Bộ phận Một cửa Phòng Cảnh sát giao thông Công an TP Đà Nẵng (hoặc Công an cấp xã có bố trí điểm tiếp nhận).',
      postal: 'Đăng ký nhận GPLX vật lý qua bưu điện sau khi hoàn thành thủ tục.'
    },
    receptionPlace: [
      'Cơ sở 1 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng.',
      'Cơ sở 2 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng.'
    ],
    steps: [
      {
        step: 1,
        title: 'Kiểm tra dữ liệu và nộp hồ sơ báo mất',
        description: 'Kiểm tra thông tin GPLX trên VNeID/VNeTraffic và tình trạng xử phạt giao thông. Sau đó khai báo trực tuyến hoặc nộp trực tiếp tại quầy tiếp nhận.',
        department: 'VNeID / Cổng DVC hoặc Phòng CSGT Đà Nẵng',
        duration: 'Trong ngày làm việc'
      },
      {
        step: 2,
        title: 'Tra cứu xác minh vi phạm trên hệ thống',
        description: 'Cán bộ nghiệp vụ đối chiếu dữ liệu GPLX trên hệ thống xử lý vi phạm trật tự ATGT đường bộ, dữ liệu tước quyền sử dụng và điểm GPLX hiện còn.',
        department: 'Đội sát hạch cấp GPLX cơ giới đường bộ - Phòng CSGT',
        duration: 'Trong ngày làm việc'
      },
      {
        step: 3,
        title: 'Thẩm tra thời hạn sử dụng của GPLX',
        description: 'Nếu GPLX ô tô còn hạn hoặc quá hạn dưới 30 ngày thì chuyển bước cấp lại; nếu quá hạn từ đủ 30 ngày đến dưới 01 năm (hoặc từ đủ 01 năm trở lên) thì chuyển sang quy trình sát hạch lại tương ứng.',
        department: 'Phòng CSGT Công an TP Đà Nẵng',
        duration: 'Theo quy định nghiệp vụ'
      },
      {
        step: 4,
        title: 'Nộp lệ phí và phê duyệt cấp lại',
        description: 'Nộp lệ phí trực tiếp (hoặc miễn lệ phí nếu nộp online qua VNeID mức 2 trong thời gian áp dụng). Cấp có thẩm quyền phê duyệt cấp lại GPLX.',
        department: 'Phòng CSGT Công an TP Đà Nẵng',
        duration: 'Theo trình tự đổi GPLX'
      },
      {
        step: 5,
        title: 'Tích hợp điện tử, in thẻ PET và trả kết quả',
        description: 'Đồng bộ dữ liệu lên ứng dụng VNeID mức 2, in phôi thẻ PET và trả GPLX trực tiếp hoặc qua đường bưu điện.',
        department: 'Bộ phận Trả kết quả / Bưu điện',
        duration: 'Theo lịch hẹn'
      }
    ],
    processingTime: 'Theo trình tự đổi GPLX đối với bằng còn hạn (không còn quy định chờ xác minh 02 tháng như trước đây)',
    fee: {
      amount: '115.000 VNĐ / lần (0 VNĐ khi nộp online qua VNeID mức 2 đến 28/02/2027)',
      unit: 'VNĐ / lần cấp lại',
      note: 'Nộp trực tiếp: 115.000 VNĐ / lần. Nộp trực tuyến qua tài khoản VNeID mức 2 (15/8/2026 – 28/02/2027): 0 VNĐ (miễn lệ phí). Trường hợp mất kèm quá hạn phải thi lại: đóng thêm phí sát hạch theo nội dung phải thi.',
      legalBasis: 'Thông tư số 154/2025/TT-BTC và Thông tư số 117/2026/TT-BTC của Bộ Tài chính (đối chiếu hiệu lực mới nhất).'
    },
    result: 'Giấy phép lái xe mới bằng vật liệu PET có mã QR và đồng bộ dữ liệu số trên VNeID.',
    legalBases: [
      {
        documentName: 'Luật Trật tự, an toàn giao thông đường bộ',
        documentNumber: 'Số 36/2024/QH15 (sửa đổi bởi Luật số 118/2025/QH15)',
        article: 'Điều 62',
        effectiveDate: '01/01/2025'
      },
      {
        documentName: 'Thông tư của Bộ Công an quy định về sát hạch, cấp, đổi, cấp lại, thu hồi, sử dụng GPLX',
        documentNumber: 'Thông tư số 108/2026/TT-BCA',
        article: 'Điều 20 (đối chiếu số điều cụ thể trên văn bản gốc)',
        effectiveDate: '01/07/2026'
      },
      {
        documentName: 'Thông tư của Bộ Tài chính quy định mức thu và miễn lệ phí trực tuyến',
        documentNumber: 'Thông tư số 154/2025/TT-BTC & Thông tư số 117/2026/TT-BTC',
        article: 'Biểu mức thu và miễn lệ phí trực tuyến',
        effectiveDate: 'Đối chiếu hiệu lực mới nhất'
      }
    ],
    forms: [],
    faqs: [],
    onlineServiceUrl: 'https://dichvucong.bocongan.gov.vn',
    isOfficial: true,
    lastUpdated: '24/12/2026',
    statusBadge: 'Áp dụng Thông tư 108/2026/TT-BCA'
  },
  {
    id: 'gplx-04',
    slug: 'dang-ky-kiem-tra-phuc-hoi-diem-gplx',
    code: '1.002848.000.00.00.H14',
    title: 'Đăng ký kiểm tra phục hồi điểm giấy phép lái xe',
    shortDescription: 'Quy trình đăng ký kiểm tra kiến thức pháp luật về trật tự, ATGT đường bộ khi GPLX bị trừ hết 12 điểm theo Luật Trật tự, ATGT đường bộ 2024 và Thông tư 105/2026/TT-BCA.',
    category: 'phuc-hoi-diem',
    categoryLabel: 'Phục hồi điểm GPLX',
    targetAudience: [
      'Người điều khiển phương tiện có Giấy phép lái xe bị trừ hết 12 điểm do vi phạm hành chính về trật tự, an toàn giao thông đường bộ.',
      'Người đã chấp hành xong toàn bộ quyết định xử phạt vi phạm hành chính liên quan.'
    ],
    conditions: [
      'GPLX đã bị trừ hết 12 điểm trên hệ thống cơ sở dữ liệu quản lý.',
      'Đã chấp hành xong toàn bộ các quyết định xử phạt vi phạm hành chính phát sinh theo quy định.',
      'Đã đủ thời hạn tối thiểu 06 tháng kể từ ngày bị trừ hết điểm (theo khoản 2 Điều 58 Luật Trật tự, an toàn giao thông đường bộ 2024).',
      'Đủ điều kiện sức khỏe lái xe theo quy định.'
    ],
    dossier: [
      {
        id: 'd4-1',
        name: 'Đơn đề nghị kiểm tra kiến thức pháp luật về trật tự, ATGT đường bộ (Mẫu số 01 Phụ lục Thông tư 105/2026/TT-BCA)',
        isOriginal: true,
        isCopy: false,
        note: 'Kê khai trực tuyến khi nộp qua VNeID / Cổng DVC'
      },
      {
        id: 'd4-2',
        name: 'Giấy khám sức khỏe của người đăng ký kiểm tra còn giá trị sử dụng',
        isOriginal: true,
        isCopy: false,
        note: 'Bản giấy hoặc bản điện tử liên thông do cơ sở y tế có thẩm quyền cấp'
      },
      {
        id: 'd4-3',
        name: 'Thẻ Căn cước / CCCD còn hiệu lực',
        isOriginal: false,
        isCopy: true,
        note: 'Mang theo bản chính đối chiếu khi nộp trực tiếp; tự động xác thực khi nộp online'
      }
    ],
    dossierCount: '01 bộ hồ sơ',
    executionMethod: {
      online: 'Đăng ký dự kiểm tra trực tuyến trên Cổng Dịch vụ công hoặc qua ứng dụng định danh điện tử VNeID mức 2.',
      inPerson: 'Nộp hồ sơ trực tiếp tại Phòng Cảnh sát giao thông Công an TP Đà Nẵng.',
      postal: 'Gửi hồ sơ đăng ký qua bưu chính đến cơ quan Cảnh sát giao thông có thẩm quyền.'
    },
    receptionPlace: [
      'Cơ sở 1 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng.',
      'Cơ sở 2 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng.'
    ],
    steps: [
      {
        step: 1,
        title: 'Kiểm tra điều kiện thời gian và chuẩn bị hồ sơ',
        description: 'Tra cứu điểm GPLX trên VNeID hoặc Cổng DVC. Nếu đã đủ tối thiểu 06 tháng kể từ ngày bị trừ hết điểm và đã chấp hành xong xử phạt, chuẩn bị đơn theo Mẫu số 01 và Giấy khám sức khỏe còn hạn.',
        department: 'Công dân thực hiện',
        duration: 'Chủ động'
      },
      {
        step: 2,
        title: 'Tiếp nhận và thông báo lịch kiểm tra',
        description: 'Phòng CSGT kiểm tra hồ sơ hợp lệ, công bố và thông báo thời gian, địa điểm kiểm tra kiến thức pháp luật trên Cổng thông tin điện tử hoặc qua VNeID/tin nhắn.',
        department: 'Đội sát hạch cấp GPLX cơ giới đường bộ - Phòng CSGT',
        duration: 'Theo lịch công bố'
      },
      {
        step: 3,
        title: 'Tham gia bài kiểm tra lý thuyết pháp luật',
        description: 'Thí sinh làm bài trắc nghiệm trên máy tính (cấu trúc đề, thời gian và điểm đạt tương đương bài sát hạch lý thuyết của hạng GPLX tương ứng).',
        department: 'Hội đồng kiểm tra Phòng CSGT',
        duration: '01 buổi kiểm tra'
      },
      {
        step: 4,
        title: 'Đánh giá kết quả kiểm tra',
        description: 'Máy tính chấm điểm tự động. Nếu ĐẠT yêu cầu, lập biên bản công nhận kết quả. Nếu CHƯA ĐẠT, người dự kiểm tra được quyền đăng ký kiểm tra lại sau 07 ngày làm việc kể từ ngày kết thúc kỳ kiểm tra trước đó.',
        department: 'Hội đồng kiểm tra',
        duration: 'Có kết quả ngay sau khi nộp bài'
      },
      {
        step: 5,
        title: 'Phục hồi đủ 12 điểm trên hệ thống',
        description: 'Cơ quan Cảnh sát giao thông cập nhật trạng thái phục hồi đủ 12 điểm vào Cơ sở dữ liệu quốc gia về giấy phép lái xe và đồng bộ lên ứng dụng VNeID mức 2.',
        department: 'Cơ sở dữ liệu CSGT & VNeID',
        duration: 'Sau khi đạt yêu cầu'
      }
    ],
    processingTime: 'Theo lịch kiểm tra được cơ quan có thẩm quyền công bố trên Cổng thông tin điện tử; cập nhật phục hồi điểm trên hệ thống sau khi đạt yêu cầu.',
    fee: {
      amount: 'Miễn phí kiểm tra kiến thức pháp luật (đối chiếu biểu phí hiện hành tại nơi tiếp nhận)',
      unit: 'Miễn phí',
      note: 'Miễn phí kiểm tra kiến thức pháp luật phục hồi điểm GPLX (nên đối chiếu thông báo mới nhất tại nơi tiếp nhận). Không phát sinh lệ phí in/cấp đổi thẻ PET mới.',
      legalBasis: 'Thông tư số 65/2024/TT-BCA (sửa đổi, bổ sung bởi Thông tư số 105/2026/TT-BCA) của Bộ Công an'
    },
    result: 'Thông báo kết quả đạt yêu cầu và phục hồi đủ 12 điểm trên hệ thống dữ liệu VNeID.',
    legalBases: [
      {
        documentName: 'Luật Trật tự, an toàn giao thông đường bộ',
        documentNumber: 'Số 36/2024/QH15',
        article: 'Điều 58: Điểm của giấy phép lái xe',
        effectiveDate: '01/01/2025'
      },
      {
        documentName: 'Thông tư của Bộ Công an quy định về kiểm tra kiến thức pháp luật về trật tự, an toàn giao thông đường bộ để phục hồi điểm GPLX',
        documentNumber: 'Thông tư số 65/2024/TT-BCA (sửa đổi, bổ sung bởi Thông tư số 105/2026/TT-BCA)',
        article: 'Kiểm tra kiến thức pháp luật để phục hồi điểm GPLX',
        effectiveDate: '01/07/2026'
      }
    ],
    forms: [],
    faqs: [
      {
        question: 'GPLX bị trừ một phần điểm (chưa hết 12 điểm) thì có cần đi thi kiểm tra không?',
        answer: 'KHÔNG. Theo quy định tại Điều 58 Luật Trật tự, an toàn giao thông đường bộ 2024, trường hợp GPLX bị trừ điểm nhưng chưa bị trừ hết 12 điểm, nếu trong thời hạn 12 tháng kể từ ngày bị trừ điểm gần nhất mà không bị trừ thêm điểm nào thì hệ thống sẽ TỰ ĐỘNG PHỤC HỒI ĐỦ 12 ĐIỂM, công dân không phải đăng ký hay đi thi kiểm tra.'
      },
      {
        question: 'Khi bị trừ hết 12 điểm thì có được điều khiển xe ra đường không?',
        answer: 'Người có GPLX bị trừ hết điểm KHÔNG ĐƯỢC PHÉP điều khiển phương tiện tham gia giao thông đường bộ. Nếu cố tình lái xe sẽ bị xử phạt như hành vi không có Giấy phép lái xe hợp lệ.'
      }
    ],
    onlineServiceUrl: 'https://dichvucong.bocongan.gov.vn',
    isOfficial: true,
    lastUpdated: '24/12/2026',
    statusBadge: 'Áp dụng Thông tư 105/2026/TT-BCA'
  },
  {
    id: 'gplx-05',
    slug: 'dang-ky-sat-hach-khi-gplx-qua-han',
    code: '1.002849.000.00.00.H14',
    title: 'Đăng ký sát hạch khi giấy phép lái xe quá hạn',
    shortDescription: 'Quy định rõ các mốc thời gian quá hạn GPLX ô tô (dưới 30 ngày, từ đủ 30 ngày đến dưới 01 năm, từ đủ 01 năm trở lên), nội dung sát hạch tương ứng và thủ tục đăng ký sát hạch phục hồi bằng lái.',
    category: 'qua-han',
    categoryLabel: 'GPLX quá hạn',
    targetAudience: [
      'Người có Giấy phép lái xe ô tô (hoặc GPLX có thời hạn) đã hết hạn sử dụng nhưng chưa thực hiện đổi theo quy định.',
      'Công dân Việt Nam, người nước ngoài cư trú hợp pháp có GPLX quá hạn có nhu cầu khôi phục giá trị sử dụng.'
    ],
    conditions: [
      'GPLX phải còn dữ liệu trong hệ thống quản lý cơ sở dữ liệu GPLX.',
      'Không đang trong thời gian bị tạm giữ, tước quyền sử dụng GPLX, hoặc chưa hoàn thành việc xử lý vi phạm hành chính về trật tự, an toàn giao thông đường bộ.',
      'Có Giấy khám sức khỏe của người lái xe đủ điều kiện theo hạng xe tương ứng (khuyến khích bản điện tử liên thông).',
      'Phân loại chính xác thời gian quá hạn tính đến ngày nộp hồ sơ hợp lệ:\n+ Quá hạn dưới 30 ngày: Được đổi GPLX, KHÔNG phải sát hạch lại lý thuyết.\n+ Quá hạn từ đủ 30 ngày đến dưới 01 năm: Phải sát hạch lại lý thuyết.\n+ Quá hạn từ đủ 01 năm trở lên: Phải sát hạch lại cả lý thuyết, thực hành trong hình và thực hành trên đường.'
    ],
    dossier: [
      {
        id: 'd5-1',
        name: 'Thông tin kê khai đăng ký sát hạch lại GPLX quá hạn qua Cổng DVC / VNeID',
        isOriginal: true,
        isCopy: false,
        note: 'Thực hiện điện tử (hoặc theo mẫu tại quầy khi nộp trực tiếp)'
      },
      {
        id: 'd5-2',
        name: 'Giấy phép lái xe quá hạn',
        isOriginal: false,
        isCopy: true,
        note: 'Kèm bản chính đối chiếu; nếu bị mất thì khai báo bổ sung theo thủ tục cấp lại'
      },
      {
        id: 'd5-3',
        name: 'Hồ sơ gốc lái xe (nếu có)',
        isOriginal: true,
        isCopy: false,
        note: 'Dùng để đối chiếu khi dữ liệu trên hệ thống chưa đầy đủ'
      },
      {
        id: 'd5-4',
        name: 'Giấy khám sức khỏe của người lái xe do cơ sở y tế có thẩm quyền cấp',
        isOriginal: true,
        isCopy: false,
        note: 'Bắt buộc với trường hợp sát hạch lại (khuyến khích bản điện tử liên thông)'
      },
      {
        id: 'd5-5',
        name: 'Thẻ Căn cước / CCCD / Hộ chiếu còn thời hạn',
        isOriginal: false,
        isCopy: true,
        note: 'Xuất trình bản chính để đối chiếu khi nộp trực tiếp'
      }
    ],
    dossierCount: '01 bộ hồ sơ',
    executionMethod: {
      online: 'Nếu quá hạn dưới 30 ngày, làm thủ tục đổi online qua VNeID mức 2 / Cổng DVC quốc gia; trường hợp phải sát hạch lại, đăng ký bước đầu qua Cổng DVC.',
      inPerson: 'Nộp hồ sơ tại Bộ phận Một cửa Phòng Cảnh sát giao thông Công an TP Đà Nẵng để hoàn thiện hồ sơ dự sát hạch.',
      postal: 'Đăng ký nhận GPLX vật lý qua bưu điện sau khi đạt sát hạch.'
    },
    receptionPlace: [
      'Cơ sở 1 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng.',
      'Cơ sở 2 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng.'
    ],
    steps: [
      {
        step: 1,
        title: 'Xác định chính xác thời gian GPLX đã quá hạn',
        description: 'Kiểm tra mục "Có giá trị đến / Expires" trên mặt trước GPLX đối chiếu với ngày nộp hồ sơ để xác định thuộc nhóm dưới 30 ngày, từ đủ 30 ngày đến dưới 01 năm, hay từ đủ 01 năm trở lên.',
        department: 'Công dân thực hiện',
        duration: 'Ngay lập tức'
      },
      {
        step: 2,
        title: 'Khám sức khỏe và nộp hồ sơ',
        description: 'Khám sức khỏe lái xe tại cơ sở y tế đủ điều kiện và nộp hồ sơ qua Cổng DVC / VNeID hoặc trực tiếp tại Phòng CSGT.',
        department: 'Cơ sở y tế & Phòng CSGT Đà Nẵng',
        duration: 'Trong ngày làm việc'
      },
      {
        step: 3,
        title: 'Thẩm định hồ sơ và thông báo lịch sát hạch',
        description: 'Kiểm tra tính hợp lệ của hồ sơ, đối chiếu dữ liệu vi phạm hành chính và thông báo lịch sát hạch tương ứng trước ít nhất 02 ngày làm việc.',
        department: 'Đội sát hạch cấp GPLX cơ giới đường bộ - Phòng CSGT',
        duration: 'Trước ít nhất 02 ngày làm việc'
      },
      {
        step: 4,
        title: 'Tham gia kỳ sát hạch phục hồi',
        description: 'Thi theo nội dung tương ứng: quá hạn từ đủ 30 ngày đến dưới 01 năm thi lý thuyết; từ đủ 01 năm trở lên thi lý thuyết → thực hành trong hình → thực hành trên đường (thi tuần tự bắt buộc, đã bỏ bài thi mô phỏng).',
        department: 'Hội đồng sát hạch / Trung tâm sát hạch',
        duration: 'Theo lịch sát hạch triệu tập'
      },
      {
        step: 5,
        title: 'Tích hợp điện tử, in thẻ PET và trả kết quả',
        description: 'Tích hợp GPLX điện tử lên VNeID sau khoảng 2 giờ kể từ khi đạt; in và trả GPLX vật lý trong 3,5 ngày làm việc.',
        department: 'Phòng CSGT & Bưu điện',
        duration: '3,5 ngày làm việc'
      }
    ],
    processingTime: 'Theo lịch tổ chức kỳ sát hạch; sau khi đạt, tích hợp VNeID khoảng 2 giờ và trả bằng vật lý trong 3,5 ngày làm việc.',
    fee: {
      amount: 'Tùy vào nội dung sát hạch lại (lệ phí cấp GPLX: 115.000 VNĐ/lần)',
      unit: 'VNĐ / lần',
      note: 'Lệ phí cấp GPLX: 115.000 VNĐ / lần (riêng trường hợp quá hạn dưới 30 ngày nộp đổi trực tuyến qua VNeID mức 2 đến hết 28/02/2027 được miễn lệ phí 0 VNĐ). Phí sát hạch lại (ô tô tham khảo): Lý thuyết 100.000 VNĐ; thực hành trong hình 350.000 VNĐ; thực hành trên đường 80.000 VNĐ.',
      legalBasis: 'Thông tư số 154/2025/TT-BTC và Thông tư số 117/2026/TT-BTC của Bộ Tài chính (đối chiếu biểu phí hiện hành tại nơi tiếp nhận).'
    },
    result: 'Giấy phép lái xe mới bằng vật liệu PET có mã QR và dữ liệu đồng bộ trên VNeID.',
    legalBases: [
      {
        documentName: 'Luật Trật tự, an toàn giao thông đường bộ',
        documentNumber: 'Số 36/2024/QH15 (sửa đổi bởi Luật số 118/2025/QH15)',
        article: 'Điều 61, Điều 62',
        effectiveDate: '01/01/2025'
      },
      {
        documentName: 'Thông tư của Bộ Công an quy định về sát hạch, cấp, đổi, cấp lại, thu hồi, sử dụng GPLX',
        documentNumber: 'Thông tư số 108/2026/TT-BCA',
        article: 'điểm a khoản 2 Điều 19 (đối chiếu số điều cụ thể trên văn bản gốc)',
        effectiveDate: '01/07/2026'
      },
      {
        documentName: 'Nghị định quy định xử phạt vi phạm hành chính về trật tự, an toàn giao thông đường bộ',
        documentNumber: 'Nghị định số 168/2024/NĐ-CP',
        article: 'Điều 18 về mức phạt sử dụng GPLX quá hạn',
        effectiveDate: '01/01/2025'
      }
    ],
    forms: [],
    faqs: [
      {
        question: 'GPLX của tôi hết hạn được 15 ngày thì có phải thi lại không?',
        answer: 'KHÔNG. GPLX quá hạn dưới 30 ngày vẫn được làm thủ tục đổi bình thường như GPLX còn hạn mà không phải tham gia kỳ sát hạch lại.'
      },
      {
        question: 'GPLX quá hạn trên 01 năm thì có phải đi học lại từ đầu không?',
        answer: 'Theo quy định, người có GPLX quá hạn từ đủ 01 năm trở lên PHẢI SÁT HẠCH LẠI CẢ LÝ THUYẾT, THỰC HÀNH TRONG HÌNH VÀ TRÊN ĐƯỜNG (đã bỏ bài thi mô phỏng), nhưng KHÔNG BẮT BUỘC phải đi học lại khóa đào tạo từ đầu nếu còn lưu hồ sơ gốc hoặc dữ liệu trên hệ thống.'
      }
    ],
    onlineServiceUrl: 'https://dichvucong.bocongan.gov.vn',
    isOfficial: true,
    lastUpdated: '24/12/2026',
    statusBadge: 'Áp dụng Thông tư 108/2026/TT-BCA'
  },
  {
    id: 'gplx-06',
    slug: 'cap-giay-phep-lai-xe-quoc-te',
    code: '1.002850.000.00.00.H14',
    title: 'Cấp giấy phép lái xe quốc tế (IDP)',
    shortDescription: 'Cấp Giấy phép lái xe quốc tế (International Driving Permit - IDP) theo Công ước Vienna 1968, cho phép công dân Việt Nam lái xe hợp pháp tại hơn 85 quốc gia và vùng lãnh thổ thành viên.',
    category: 'quoc-te',
    categoryLabel: 'GPLX Quốc tế',
    targetAudience: [
      'Công dân Việt Nam hoặc người nước ngoài có thẻ thường trú tại Việt Nam đã được cấp Giấy phép lái xe quốc gia bằng vật liệu PET còn giá trị sử dụng.',
      'Người có nhu cầu ra nước ngoài học tập, công tác, du lịch, thăm thân và tự điều khiển phương tiện tại các nước tham gia Công ước Vienna 1968.'
    ],
    conditions: [
      'Có Giấy phép lái xe quốc gia bằng vật liệu PET do cơ quan có thẩm quyền của Việt Nam cấp còn giá trị sử dụng.',
      'Có hộ chiếu còn thời hạn sử dụng hợp lệ.',
      'Thông tin cá nhân trên GPLX quốc gia trùng khớp với thông tin trên hộ chiếu.',
      'GPLX quốc gia không đang trong thời gian bị tước quyền sử dụng, bị trừ hết 12 điểm hoặc chưa hoàn thành việc xử lý vi phạm hành chính về trật tự, an toàn giao thông đường bộ.'
    ],
    dossier: [
      {
        id: 'd6-1',
        name: 'Thông tin kê khai đề nghị cấp Giấy phép lái xe quốc tế trên Cổng DVC quốc gia / VNeID',
        isOriginal: true,
        isCopy: false,
        note: 'Khai trực tuyến hoặc tại cơ quan tiếp nhận (không cần đơn đề nghị giấy khi nộp online)'
      },
      {
        id: 'd6-2',
        name: 'Ảnh chụp mặt trước và mặt sau Giấy phép lái xe quốc gia bằng vật liệu PET',
        isOriginal: false,
        isCopy: true,
        note: 'Còn thời hạn sử dụng'
      },
      {
        id: 'd6-3',
        name: 'Ảnh chụp trang thông tin hộ chiếu còn giá trị sử dụng',
        isOriginal: false,
        isCopy: true,
        note: 'Hiển thị rõ ảnh, họ tên, ngày sinh, số hộ chiếu và thời hạn'
      },
      {
        id: 'd6-4',
        name: 'File ảnh chân dung số kích thước 3x4 cm nền trắng chuẩn ICAO',
        isOriginal: true,
        isCopy: false,
        note: 'Chụp không quá 06 tháng, mắt nhìn thẳng, không đeo kính râm'
      }
    ],
    dossierCount: '01 bộ hồ sơ',
    executionMethod: {
      online: 'Nộp hồ sơ trực tuyến toàn trình qua Cổng Dịch vụ công quốc gia hoặc Cổng Dịch vụ công Bộ Công an.',
      inPerson: 'Nộp tại Bộ phận Một cửa Phòng Cảnh sát giao thông Công an TP Đà Nẵng.',
      postal: 'Nhận quyển IDP qua dịch vụ chuyển phát bưu chính công ích.'
    },
    receptionPlace: [
      'Cơ sở 1 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng.',
      'Cơ sở 2 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng.'
    ],
    steps: [
      {
        step: 1,
        title: 'Đăng ký hồ sơ trực tuyến',
        description: 'Chọn thủ tục "Cấp giấy phép lái xe quốc tế", nhập số GPLX PET quốc gia và số hộ chiếu để hệ thống kiểm tra, đối chiếu dữ liệu.',
        department: 'Cổng Dịch vụ công / VNeID',
        duration: '10 phút'
      },
      {
        step: 2,
        title: 'Tải ảnh chân dung và mẫu chữ ký',
        description: 'Đính kèm file ảnh chân dung nền trắng, ảnh GPLX, hộ chiếu và file mẫu chữ ký của người đăng ký.',
        department: 'Công dân thao tác',
        duration: 'Trong bước nộp'
      },
      {
        step: 3,
        title: 'Thẩm tra nghiệp vụ và phê duyệt',
        description: 'Cán bộ đối chiếu tính xác thực của GPLX PET quốc gia, hộ chiếu và kiểm tra trạng thái vi phạm hành chính, tước quyền sử dụng.',
        department: 'Đội sát hạch cấp GPLX cơ giới đường bộ - Phòng CSGT',
        duration: 'Trong quy trình giải quyết'
      },
      {
        step: 4,
        title: 'Nộp lệ phí cấp IDP trực tuyến',
        description: 'Thanh toán lệ phí 115.000 VNĐ/lần qua tài khoản ngân hàng hoặc ví điện tử liên kết Cổng DVC.',
        department: 'Cổng thanh toán quốc gia',
        duration: 'Ngay khi có thông báo nộp phí'
      },
      {
        step: 5,
        title: 'In ấn quyển IDP và trả kết quả',
        description: 'In quyển Giấy phép lái xe quốc tế khổ A6 (bằng tiếng Việt, Anh, Pháp, Nga, Tây Ban Nha) và chuyển phát đến công dân trong 2,5 ngày làm việc.',
        department: 'Phòng CSGT và Bưu điện Đà Nẵng',
        duration: '2,5 ngày làm việc'
      }
    ],
    processingTime: '2,5 ngày làm việc kể từ ngày nhận đủ hồ sơ hợp lệ (rút ngắn từ 05 ngày trước đây).',
    fee: {
      amount: '115.000 VNĐ / lần cấp',
      unit: 'VNĐ / cuốn IDP',
      note: 'Lệ phí cấp GPLX quốc tế (IDP): 115.000 VNĐ / lần cấp.',
      legalBasis: 'Thông tư số 154/2025/TT-BTC của Bộ Tài chính (đối chiếu biểu phí hiện hành tại nơi tiếp nhận).'
    },
    result: 'Giấy phép lái xe quốc tế (IDP) dạng quyển sổ khổ A6 theo mẫu chuẩn Công ước Vienna 1968.',
    legalBases: [
      {
        documentName: 'Công ước Vienna 1968 về Giao thông đường bộ',
        documentNumber: 'Công ước Vienna 1968',
        article: 'Điều 41 và Phụ lục 7 về Giấy phép lái xe quốc tế',
        effectiveDate: 'Áp dụng tại hơn 85 quốc gia thành viên'
      },
      {
        documentName: 'Luật Trật tự, an toàn giao thông đường bộ',
        documentNumber: 'Số 36/2024/QH15 (sửa đổi bởi Luật số 118/2025/QH15)',
        article: 'Điều 63: Giấy phép lái xe quốc tế',
        effectiveDate: '01/01/2025'
      },
      {
        documentName: 'Thông tư của Bộ Công an quy định về sát hạch, cấp, đổi, cấp lại, thu hồi, sử dụng GPLX và GPLX quốc tế',
        documentNumber: 'Thông tư số 108/2026/TT-BCA',
        article: 'Quy định về cấp, sử dụng GPLX quốc tế (IDP)',
        effectiveDate: '01/07/2026'
      }
    ],
    forms: [],
    faqs: [
      {
        question: 'Giấy phép lái xe quốc tế (IDP) có thời hạn bao lâu?',
        answer: 'IDP do Việt Nam cấp có thời hạn không quá 03 năm kể từ ngày cấp và phải phù hợp với thời hạn còn lại của GPLX quốc gia Việt Nam.'
      },
      {
        question: 'Có được sử dụng GPLX quốc tế (IDP) để lái xe tại Việt Nam không?',
        answer: 'KHÔNG. IDP do Việt Nam cấp không có giá trị sử dụng trong lãnh thổ Việt Nam. Công dân Việt Nam khi lái xe trong nước bắt buộc phải sử dụng GPLX quốc gia.'
      },
      {
        question: 'Nước nào không công nhận IDP do Việt Nam cấp?',
        answer: 'Các quốc gia không tham gia Công ước Vienna 1968 (như Mỹ, Úc, Canada, Trung Quốc, Nhật Bản, Hàn Quốc...) có thể không công nhận IDP do Việt Nam cấp. Bạn cần kiểm tra quy định cụ thể của từng nước trước khi khởi hành.'
      }
    ],
    onlineServiceUrl: 'https://dichvucong.bocongan.gov.vn',
    isOfficial: true,
    lastUpdated: '24/12/2026',
    statusBadge: 'Chuẩn Công ước Vienna 1968 & Thông tư 108/2026/TT-BCA'
  },
  {
    id: 'gplx-07',
    slug: 'doi-giay-phep-lai-xe-quoc-te',
    code: '1.002851.000.00.00.H14',
    title: 'Đổi, cấp lại giấy phép lái xe quốc tế',
    shortDescription: 'Thủ tục đổi, cấp lại Giấy phép lái xe quốc tế (IDP) khi bị hỏng, rách nát, mờ thông tin hoặc bị mất theo quy định pháp luật hiện hành.',
    category: 'quoc-te',
    categoryLabel: 'GPLX Quốc tế',
    targetAudience: [
      'Công dân Việt Nam hoặc người nước ngoài có thẻ thường trú tại Việt Nam đã được cấp IDP nhưng bị mất, hư hỏng, rách nát trang sổ IDP.',
      'Người đã được cấp IDP nhưng thay đổi thông tin hộ chiếu hoặc thông tin GPLX quốc gia.'
    ],
    conditions: [
      'Đã từng được cơ quan có thẩm quyền Việt Nam cấp Giấy phép lái xe quốc tế (IDP) và còn dữ liệu lưu trữ.',
      'GPLX quốc gia Việt Nam bằng vật liệu PET còn thời hạn sử dụng.',
      'Hộ chiếu còn thời hạn sử dụng hợp lệ.',
      'GPLX quốc gia không bị cơ quan chức năng tạm giữ, tước quyền sử dụng, trừ hết 12 điểm hoặc chưa hoàn thành việc xử lý vi phạm hành chính về trật tự, an toàn giao thông đường bộ.'
    ],
    dossier: [
      {
        id: 'd7-1',
        name: 'Thông tin đề nghị cấp lại, đổi Giấy phép lái xe quốc tế (ghi rõ lý do mất hoặc hỏng)',
        isOriginal: true,
        isCopy: false,
        note: 'Khai báo điện tử trên Cổng DVC hoặc tại bộ phận tiếp nhận'
      },
      {
        id: 'd7-2',
        name: 'Ảnh chụp/bản gốc GPLX quốc tế cũ (đối với trường hợp đổi do hư hỏng)',
        isOriginal: false,
        isCopy: true,
        note: 'Nộp lại IDP cũ bị hỏng để thu hồi khi làm trực tiếp'
      },
      {
        id: 'd7-3',
        name: 'Ảnh chụp mặt trước và mặt sau GPLX quốc gia bằng vật liệu PET',
        isOriginal: false,
        isCopy: true,
        note: 'Còn thời hạn hiệu lực'
      },
      {
        id: 'd7-4',
        name: 'Ảnh chụp trang thông tin hộ chiếu còn giá trị và file ảnh chân dung số 3x4 cm nền trắng',
        isOriginal: false,
        isCopy: true,
        note: 'Ảnh chân dung rõ nét, chụp không quá 06 tháng'
      }
    ],
    dossierCount: '01 bộ hồ sơ',
    executionMethod: {
      online: 'Thực hiện trực tuyến qua Cổng Dịch vụ công quốc gia hoặc Cổng Dịch vụ công Bộ Công an.',
      inPerson: 'Nộp tại Bộ phận Một cửa Phòng Cảnh sát giao thông Công an TP Đà Nẵng.',
      postal: 'Nhận kết quả IDP cấp lại qua dịch vụ chuyển phát bưu chính công ích.'
    },
    receptionPlace: [
      'Cơ sở 1 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng.',
      'Cơ sở 2 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng.'
    ],
    steps: [
      {
        step: 1,
        title: 'Kê khai thông tin trực tuyến hoặc tại quầy',
        description: 'Truy cập hệ thống DVC hoặc đến cơ quan tiếp nhận xuất trình Căn cước/hộ chiếu để khai báo thông tin xin cấp lại/đổi IDP và đính kèm tài liệu cần thiết.',
        department: 'Cổng DVC / Phòng CSGT',
        duration: 'Trong ngày'
      },
      {
        step: 2,
        title: 'Thẩm tra dữ liệu IDP đã cấp',
        description: 'Cán bộ kiểm tra dữ liệu quyển IDP đã cấp lần trước trên hệ thống quản lý tập trung, đồng thời kiểm tra tính hợp lệ của GPLX quốc gia và tình trạng vi phạm hành chính.',
        department: 'Đội sát hạch cấp GPLX cơ giới đường bộ - Phòng CSGT',
        duration: '01 ngày làm việc'
      },
      {
        step: 3,
        title: 'Hủy giá trị IDP cũ (nếu mất/hỏng) và in ấn IDP mới',
        description: 'Cập nhật trạng thái hủy giá trị quyển IDP cũ trên hệ thống và in quyển IDP mới.',
        department: 'Phòng CSGT Công an TP Đà Nẵng',
        duration: '01 ngày làm việc'
      },
      {
        step: 4,
        title: 'Trả kết quả IDP cho công dân',
        description: 'Bàn giao quyển IDP mới trong 2,5 ngày làm việc tại quầy hoặc gửi qua đường bưu điện.',
        department: 'Bộ phận Trả kết quả / Bưu điện',
        duration: '2,5 ngày làm việc'
      }
    ],
    processingTime: '2,5 ngày làm việc kể từ ngày nhận đủ hồ sơ hợp lệ.',
    fee: {
      amount: '115.000 VNĐ / lần',
      unit: 'VNĐ / cuốn',
      note: 'Lệ phí đổi, cấp lại GPLX quốc tế (IDP): 115.000 VNĐ / lần.',
      legalBasis: 'Thông tư số 154/2025/TT-BTC của Bộ Tài chính (đối chiếu biểu phí hiện hành tại nơi tiếp nhận).'
    },
    result: 'Giấy phép lái xe quốc tế (IDP) mới được cấp thay thế.',
    legalBases: [
      {
        documentName: 'Công ước Vienna 1968 về Giao thông đường bộ',
        documentNumber: 'Công ước Vienna 1968',
        article: 'Điều 41',
        effectiveDate: 'Quốc tế (85+ quốc gia thành viên)'
      },
      {
        documentName: 'Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15 (sửa đổi bởi Luật số 118/2025/QH15)',
        documentNumber: 'Số 36/2024/QH15 (sửa đổi bởi Luật số 118/2025/QH15)',
        article: 'Điều 63: Giấy phép lái xe quốc tế',
        effectiveDate: '01/01/2025'
      },
      {
        documentName: 'Thông tư số 108/2026/TT-BCA của Bộ Công an quy định về sát hạch, cấp, đổi, cấp lại, thu hồi, sử dụng GPLX và GPLX quốc tế',
        documentNumber: 'Thông tư số 108/2026/TT-BCA',
        article: 'Quy định về đổi, cấp lại GPLX quốc tế (IDP)',
        effectiveDate: '01/07/2026'
      }
    ],
    forms: [],
    faqs: [
      {
        question: 'Khi đổi hộ chiếu mới thì có phải làm lại GPLX quốc tế IDP không?',
        answer: 'Nên làm thủ tục đổi hoặc cấp lại IDP để số hộ chiếu ghi trong quyển IDP trùng khớp với hộ chiếu hiện tại khi xuất nhập cảnh và lái xe ở nước ngoài.'
      },
      {
        question: 'Nếu quyển IDP cũ đã hết hạn sử dụng thì có làm thủ tục cấp lại được không?',
        answer: 'Không. Trường hợp IDP cũ đã hết thời hạn sử dụng, bạn cần làm thủ tục Cấp giấy phép lái xe quốc tế (IDP) mới.'
      }
    ],
    onlineServiceUrl: 'https://dichvucong.bocongan.gov.vn',
    isOfficial: true,
    lastUpdated: '24/12/2026',
    statusBadge: 'Áp dụng Thông tư 108/2026/TT-BCA'
  },
  {
    id: 'gplx-08',
    slug: 'su-dung-giay-phep-lai-xe-quoc-te',
    code: '1.002852.000.00.00.H14',
    title: 'Hướng dẫn sử dụng giấy phép lái xe quốc tế',
    shortDescription: 'Cẩm nang pháp lý về điều kiện sử dụng IDP tại nước ngoài, phạm vi hơn 85 quốc gia công nhận, nguyên tắc mang kèm GPLX quốc gia và các trường hợp bị nghiêm cấm.',
    category: 'quoc-te',
    categoryLabel: 'GPLX Quốc tế',
    targetAudience: [
      'Công dân Việt Nam và người nước ngoài cư trú tại Việt Nam đang sở hữu GPLX quốc tế do Việt Nam hoặc các quốc gia thành viên Công ước Vienna 1968 cấp.',
      'Người dân có kế hoạch lái xe, thuê xe tự lái khi đi du lịch, công tác hoặc du học tại nước ngoài.'
    ],
    conditions: [
      'Khi điều khiển phương tiện ở nước ngoài: BẮT BUỘC PHẢI MANG THEO ĐỒNG THỜI cả Giấy phép lái xe quốc tế (IDP) và Giấy phép lái xe quốc gia còn giá trị hiệu lực.',
      'Chỉ được điều khiển các hạng xe tương ứng được ghi nhận và đóng dấu trong quyển IDP.',
      'Phải tuân thủ nghiêm ngặt luật giao thông đường bộ của quốc gia sở tại nơi điều khiển phương tiện.',
      'Chỉ có giá trị tại các quốc gia cùng tham gia Công ước Vienna 1968 (không áp dụng tại các quốc gia chỉ tham gia Công ước Geneva 1949 như Mỹ, Úc, Nhật Bản nếu không có thỏa thuận song phương riêng).'
    ],
    dossier: [
      {
        id: 'd8-1',
        name: 'Quyển Giấy phép lái xe quốc tế (IDP) bản gốc nguyên vẹn',
        isOriginal: true,
        isCopy: false,
        note: 'Còn trong thời hạn ghi trên bìa'
      },
      {
        id: 'd8-2',
        name: 'Giấy phép lái xe quốc gia bằng vật liệu PET bản gốc',
        isOriginal: true,
        isCopy: false,
        note: 'Còn giá trị sử dụng và trùng khớp thông tin'
      },
      {
        id: 'd8-3',
        name: 'Hộ chiếu còn thời hạn và thị thực (visa) / dấu nhập cảnh hợp pháp',
        isOriginal: true,
        isCopy: false,
        note: 'Xuất trình khi cảnh sát giao thông nước sở tại yêu cầu kiểm tra'
      }
    ],
    dossierCount: 'Tài liệu bắt buộc mang theo khi lái xe',
    executionMethod: {
      online: 'Tra cứu danh sách 85+ quốc gia thành viên Công ước Vienna 1968 trực tiếp trên cổng thông tin.',
      inPerson: 'Đến Phòng Cảnh sát giao thông Công an TP Đà Nẵng để được giải đáp, hướng dẫn chi tiết quy định lái xe quốc tế.',
      postal: 'Không áp dụng (đây là tài liệu hướng dẫn pháp luật thực thi)'
    },
    receptionPlace: [
      'Cơ sở 1 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng.',
      'Cơ sở 2 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng.'
    ],
    steps: [
      {
        step: 1,
        title: 'Kiểm tra quốc gia đến có tham gia Công ước Vienna 1968 hay không',
        description: 'Trước khi xuất cảnh, người lái xe phải tra cứu kỹ xem quốc gia dự kiến đến có nằm trong danh sách các nước phê chuẩn Công ước Vienna 1968 hay không (ví dụ: Pháp, Đức, Ý, Nga, Hàn Quốc...).',
        department: 'Người lái xe chủ động kiểm tra',
        duration: 'Trước chuyến đi'
      },
      {
        step: 2,
        title: 'Kiểm tra hạn sử dụng của 2 loại bằng lái',
        description: 'Đảm bảo cả quyển IDP và Giấy phép lái xe quốc gia PET đều còn thời hạn trong suốt thời gian bạn lưu trú và điều khiển phương tiện ở nước ngoài.',
        department: 'Người lái xe kiểm tra',
        duration: 'Trước ngày bay'
      },
      {
        step: 3,
        title: 'Xuất trình đồng thời khi được yêu cầu kiểm tra',
        description: 'Khi cảnh sát giao thông hoặc đơn vị cho thuê xe ở nước ngoài yêu cầu, PHẢI XUẤT TRÌNH ĐỒNG THỜI: Quyển IDP + Giấy phép lái xe quốc gia Việt Nam + Hộ chiếu.',
        department: 'Cơ quan kiểm soát nước sở tại',
        duration: 'Tại thời điểm kiểm tra'
      },
      {
        step: 4,
        title: 'Tuân thủ luật giao thông sở tại',
        description: 'Nghiêm chỉnh chấp hành quy tắc giao thông, hướng đi bên phải/trái, tốc độ tối đa và các biển báo hiệu đường bộ của nước sở tại.',
        department: 'Trách nhiệm cá nhân',
        duration: 'Suốt quá trình lái xe'
      }
    ],
    processingTime: 'Hướng dẫn tra cứu pháp luật tức thời.',
    fee: {
      amount: 'Miễn phí tra cứu và hướng dẫn',
      unit: 'VNĐ',
      note: 'Công dân được cung cấp thông tin và cẩm nang hướng dẫn hoàn toàn miễn phí.',
      legalBasis: 'Quy định phổ biến giáo dục pháp luật của Bộ Công an'
    },
    result: 'Cẩm nang pháp lý và danh mục 85+ quốc gia công nhận IDP chuẩn Công ước Vienna 1968.',
    legalBases: [
      {
        documentName: 'Công ước Vienna 1968 về Giao thông đường bộ',
        documentNumber: 'Công ước Vienna 1968',
        article: 'Điều 41 và Điều 42',
        effectiveDate: 'Hiệu lực quốc tế'
      },
      {
        documentName: 'Luật Trật tự, an toàn giao thông đường bộ 2024',
        documentNumber: 'Số 36/2024/QH15',
        article: 'Điều 63: Giấy phép lái xe quốc tế',
        effectiveDate: '01/01/2025'
      },
      {
        documentName: 'Thông tư số 105/2026/TT-BCA của Bộ Công an',
        documentNumber: 'Thông tư số 105/2026/TT-BCA',
        article: 'Điều 10: Quy định về sử dụng Giấy phép lái xe quốc tế',
        effectiveDate: '2026'
      }
    ],
    forms: [],
    importantNotes: [
      'Danh sách nhóm quốc gia tham gia Công ước Vienna 1968 công nhận IDP Việt Nam: Pháp, Đức, Ý, Áo, Bỉ, Hà Lan, Nga, Hàn Quốc, Philippines, UAE, Brazil... (Mỹ, Anh, Úc, Canada, Nhật Bản tham gia Công ước Geneva 1949 nên không mặc nhiên công nhận IDP Vienna 1968).'
    ],
    faqs: [
      {
        question: 'Nếu chỉ mang theo bằng lái xe quốc tế IDP mà không mang theo bằng lái xe Việt Nam thì có bị phạt không?',
        answer: 'CÓ. Giấy phép lái xe quốc tế chỉ có giá trị khi xuất trình CÙNG VỚI Giấy phép lái xe quốc gia còn hạn. Nếu bạn chỉ mang IDP độc lập, cảnh sát nước sở tại sẽ coi như bạn lái xe không có giấy phép hợp lệ.'
      },
      {
        question: 'Đi Mỹ hoặc Nhật Bản thì dùng bằng lái xe quốc tế này được không?',
        answer: 'Mỹ và Nhật Bản chủ yếu tham gia Công ước Geneva 1949 chứ không tham gia Công ước Vienna 1968. Do đó, IDP do Việt Nam cấp (theo Công ước Vienna 1968) thông thường không được công nhận tại Mỹ và Nhật Bản, trừ khi bạn sử dụng dịch vụ đổi bằng lái xe nội địa hoặc tham gia các chương trình song phương riêng.'
      }
    ],
    onlineServiceUrl: 'https://dichvucong.bocongan.gov.vn',
    isOfficial: true,
    lastUpdated: '10/11/2026',
    statusBadge: 'Cẩm nang pháp lý quốc tế'
  }
];
