import type { Procedure } from '../types/index.ts';

export const INITIAL_PROCEDURES: Procedure[] = [
  {
    id: 'gplx-01',
    slug: 'cap-giay-phep-lai-xe-lan-dau',
    code: '1.002845.000.00.00.H14',
    title: 'Cấp giấy phép lái xe lần đầu',
    shortDescription: 'Hướng dẫn thủ tục đăng ký học, sát hạch và cấp giấy phép lái xe lần đầu cho các hạng xe mô tô (A1, A) và ô tô (B1, B, C1, C...).',
    category: 'cap-moi',
    categoryLabel: 'Cấp mới GPLX',
    targetAudience: [
      'Công dân Việt Nam đủ từ 18 tuổi trở lên (đối với hạng A1, A, B1, B, C1) hoặc đủ 21 tuổi (hạng C) tính đến ngày dự sát hạch.',
      'Người nước ngoài được phép cư trú hoặc đang làm việc, học tập hợp pháp tại Việt Nam.',
      'Đáp ứng đủ tiêu chuẩn sức khỏe theo quy định của Bộ Y tế và Bộ Công an.'
    ],
    conditions: [
      'Độ tuổi: Đủ 18 tuổi trở lên đối với hạng A1, A, B1, B, C1; đủ 21 tuổi trở lên đối với hạng C; đủ 24 tuổi đối với hạng D1, D2; đủ 27 tuổi đối với hạng D.',
      'Sức khỏe: Có Giấy khám sức khỏe của người lái xe do cơ sở y tế có thẩm quyền cấp (còn thời hạn trong 06 tháng) có tích hợp dữ liệu khám sức khỏe điện tử trên Cổng dịch vụ công hoặc hồ sơ giấy có đóng dấu giáp lai.',
      'Trình độ học vấn: Tốt nghiệp THCS trở lên đối với người học nâng hạng GPLX D1, D2, D.',
      'Đã hoàn thành khóa đào tạo lái xe tại cơ sở đào tạo lái xe được cấp phép và có chứng chỉ sơ cấp nghề hoặc chứng chỉ đào tạo theo quy định.'
    ],
    dossier: [
      {
        id: 'd1-1',
        name: 'Đơn đề nghị học, sát hạch để cấp giấy phép lái xe (theo mẫu quy định)',
        isOriginal: true,
        isCopy: false,
        note: 'Khai trực tuyến hoặc nộp mẫu giấy tại cơ sở đào tạo'
      },
      {
        id: 'd1-2',
        name: 'Bản sao thẻ Căn cước / Thẻ Căn cước công dân / Hộ chiếu còn thời hạn',
        isOriginal: false,
        isCopy: true,
        note: 'Đối với người nước ngoài: Hộ chiếu còn thời hạn trên 06 tháng và thẻ tạm trú/thường trú'
      },
      {
        id: 'd1-3',
        name: 'Giấy khám sức khỏe của người lái xe do cơ sở y tế có thẩm quyền cấp',
        isOriginal: true,
        isCopy: false,
        note: 'Có giá trị trong 06 tháng kể từ ngày cấp; khuyến khích sử dụng giấy KSK điện tử liên thông'
      },
      {
        id: 'd1-4',
        name: 'Chứng chỉ sơ cấp hoặc chứng chỉ đào tạo lái xe do cơ sở đào tạo cấp',
        isOriginal: true,
        isCopy: false,
        note: 'Do Trung tâm sát hạch / Cơ sở đào tạo tiếp nhận và chuyển giao'
      },
      {
        id: 'd1-5',
        name: '02 ảnh màu cỡ 3x4 cm nền xanh (chụp không quá 06 tháng)',
        isOriginal: true,
        isCopy: false,
        note: 'Trường hợp nộp trực tuyến tải ảnh chân dung số đạt chuẩn ICAO'
      }
    ],
    dossierCount: '01 bộ hồ sơ',
    executionMethod: {
      online: 'Đăng ký hồ sơ sát hạch qua Cổng Dịch vụ công Bộ Công an hoặc Cổng Dịch vụ công Quốc gia.',
      inPerson: 'Nộp hồ sơ trực tiếp tại Cơ sở đào tạo lái xe liên kết hoặc Bộ phận tiếp nhận và trả kết quả Phòng Cảnh sát giao thông - Công an TP Đà Nẵng.',
      postal: 'Đăng ký nhận Giấy phép lái xe qua dịch vụ bưu chính công ích sau khi trúng tuyển sát hạch.'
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
        description: 'Người có nhu cầu nộp hồ sơ tại cơ sở đào tạo lái xe đủ điều kiện, tham gia học lý thuyết pháp luật trật tự ATGT đường bộ và thực hành lái xe đủ số giờ, số km quy định (trên xe tập lái và thiết bị cabin mô phỏng).',
        department: 'Cơ sở đào tạo lái xe',
        duration: 'Theo khóa học (1 - 3 tháng)'
      },
      {
        step: 2,
        title: 'Lập danh sách thí sinh dự sát hạch',
        description: 'Cơ sở đào tạo gửi hồ sơ và danh sách người đủ điều kiện dự sát hạch đến Hội đồng sát hạch - Phòng Cảnh sát giao thông Công an TP Đà Nẵng thẩm tra.',
        department: 'Phòng CSGT Công an TP Đà Nẵng',
        duration: '05 ngày trước ngày sát hạch'
      },
      {
        step: 3,
        title: 'Tham gia kỳ sát hạch cấp GPLX',
        description: 'Thí sinh tham dự các nội dung sát hạch gồm: (1) Sát hạch lý thuyết trên máy vi tính; (2) Sát hạch lái xe trên phần mềm mô phỏng (đối với ô tô); (3) Sát hạch thực hành lái xe trong hình; (4) Sát hạch thực hành lái xe trên đường giao thông công cộng.',
        department: 'Trung tâm sát hạch lái xe / Hội đồng sát hạch',
        duration: '01 ngày'
      },
      {
        step: 4,
        title: 'Công nhận trúng tuyển và in GPLX',
        description: 'Căn cứ biên bản sát hạch đạt yêu cầu, Thủ trưởng cơ quan Công an có thẩm quyền ra quyết định công nhận kết quả và thực hiện in GPLX phôi thẻ PET theo chuẩn bảo mật.',
        department: 'Phòng CSGT Công an TP Đà Nẵng',
        duration: '07 - 10 ngày làm việc'
      },
      {
        step: 5,
        title: 'Trả kết quả giấy phép lái xe',
        description: 'Người trúng tuyển nhận GPLX trực tiếp tại Bộ phận Một cửa hoặc nhận chuyển phát qua đường bưu điện theo địa chỉ đã đăng ký.',
        department: 'Bộ phận Trả kết quả / Bưu điện',
        duration: 'Tại thời điểm thông báo'
      }
    ],
    processingTime: '10 ngày làm việc kể từ ngày kết thúc kỳ sát hạch và có kết quả đạt yêu cầu.',
    fee: {
      amount: '115.000 VNĐ / lần',
      unit: 'VNĐ / lần cấp',
      note: 'Lệ phí cấp GPLX áp dụng mức thống nhất 115.000 VNĐ / lần; chưa bao gồm phí sát hạch lý thuyết và thực hành do Trung tâm sát hạch thu theo quy định.',
      legalBasis: 'Thông tư số 37/2023/TT-BTC và Thông tư số 63/2023/TT-BTC của Bộ Tài chính'
    },
    result: 'Giấy phép lái xe quốc gia bằng vật liệu PET có mã QR tích hợp cơ sở dữ liệu VNeID.',
    legalBases: [
      {
        documentName: 'Luật Trật tự, an toàn giao thông đường bộ 2024',
        documentNumber: 'Số 36/2024/QH15',
        article: 'Điều 57, Điều 59, Điều 60, Điều 61',
        effectiveDate: '01/01/2025'
      },
      {
        documentName: 'Thông tư quy định về sát hạch, cấp giấy phép lái xe của Bộ Công an',
        documentNumber: 'Thông tư số 108/2026/TT-BCA',
        article: 'Điều 12, Điều 15, Điều 18',
        effectiveDate: '2026'
      },
      {
        documentName: 'Thông tư quy định mức thu, chế độ thu, nộp, quản lý lệ phí cấp GPLX',
        documentNumber: 'Thông tư số 37/2023/TT-BTC',
        article: 'Biểu mức thu phí, lệ phí',
        effectiveDate: '01/08/2023'
      }
    ],
    forms: [
      {
        id: 'f-01',
        code: 'Mau-01-DKH',
        name: 'Đơn đề nghị học, sát hạch để cấp giấy phép lái xe',
        description: 'Mẫu đơn chuẩn dùng cho công dân Việt Nam và người nước ngoài đăng ký học, thi cấp mới GPLX.',
        type: 'DOCX',
        samplePreviewText: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập - Tự do - Hạnh phúc\n\nĐƠN ĐỀ NGHỊ HỌC, SÁT HẠCH ĐỂ CẤP GIẤY PHÉP LÁI XE\n\nKính gửi: PHÒNG CẢNH SÁT GIAO THÔNG - CÔNG AN TP ĐÀ NẴNG\n\nTôi là: ............................................. Quốc tịch: ................\nSinh ngày: ...../...../......... Giới tính: [  ] Nam  [  ] Nữ\nSố Căn cước công dân/Hộ chiếu: ..................... Ngày cấp: ...../...../.....\nNơi thường trú: ................................................................\nNơi cư trú hiện nay: ...........................................................\nĐề nghị cho tôi được học, sát hạch để cấp giấy phép lái xe hạng: [       ]\nĐã có giấy phép lái xe số: ................. Hạng: ........ Do: ......... cấp ngày .../.../...\nTôi xin cam đoan những điều khai trên đây là hoàn toàn đúng sự thật.'
      },
      {
        id: 'f-ksk',
        code: 'Mau-KSK-GPLX',
        name: 'Giấy khám sức khỏe của người lái xe',
        description: 'Biểu mẫu theo quy định liên tịch của Bộ Y tế và Bộ Công an, bao gồm kết quả kiểm tra nồng độ cồn, ma túy, thị lực.',
        type: 'PDF',
        samplePreviewText: 'BỘ Y TẾ - BỘ CÔNG AN\nCƠ SỞ KHÁM BỆNH, CHỮA BỆNH: ........................\n\nGIẤY KHÁM SỨC KHỎE CỦA NGƯỜI LÁI XE\n(Phục vụ học tập, thi sát hạch và cấp đổi Giấy phép lái xe)\n\nHọ và tên: .....................................................................\nKết luận: ĐỦ ĐIỀU KIỆN SỨC KHỎE ĐIỀU KHIỂN PHƯƠNG TIỆN GIAO THÔNG ĐƯỜNG BỘ HẠNG: .......\nBác sĩ kết luận ký và đóng dấu cơ sở y tế.'
      }
    ],
    faqs: [
      {
        question: 'Bao nhiêu tuổi thì được thi bằng lái xe máy A1 và ô tô hạng B?',
        answer: 'Theo quy định của Luật Trật tự, an toàn giao thông đường bộ 2024, công dân đủ từ 18 tuổi trở lên tính đến ngày dự sát hạch được quyền đăng ký sát hạch lái xe mô tô hai bánh hạng A1, A và xe ô tô chở người đến 8 chỗ ngồi hạng B.'
      },
      {
        question: 'Nếu thi trượt phần thi thực hành thì có phải thi lại lý thuyết không?',
        answer: 'Thí sinh đạt phần sát hạch lý thuyết và mô phỏng nhưng không đạt phần thi thực hành sẽ được bảo lưu kết quả lý thuyết và mô phỏng trong thời hạn 01 năm kể từ ngày đạt kết quả.'
      }
    ],
    onlineServiceUrl: 'https://dichvucong.bocongan.gov.vn',
    isOfficial: true,
    lastUpdated: '10/11/2026',
    statusBadge: 'Áp dụng Luật mới 2024'
  },
  {
    id: 'gplx-02',
    slug: 'doi-giay-phep-lai-xe',
    code: '1.002846.000.00.00.H14',
    title: 'Đổi giấy phép lái xe',
    shortDescription: 'Thủ tục đổi GPLX khi bị hư hỏng, thay đổi thông tin cá nhân (CCCD, địa chỉ), đổi theo định kỳ thời hạn, đổi GPLX do nước ngoài cấp, đổi GPLX quân sự, Công an.',
    category: 'doi-gplx',
    categoryLabel: 'Đổi GPLX',
    targetAudience: [
      'Người có GPLX sắp hết hạn hoặc còn thời hạn sử dụng có nhu cầu đổi sang mẫu thẻ PET mới.',
      'Người có GPLX bị hư hỏng, mờ số, rách nát không còn nhận diện rõ ràng.',
      'Người có thay đổi thông tin cá nhân (họ tên, ngày sinh, số Căn cước công dân, nơi cư trú) so với thông tin ghi trên GPLX.',
      'Người nước ngoài, người Việt Nam định cư ở nước ngoài có GPLX quốc gia nước ngoài còn giá trị sử dụng có nhu cầu lái xe tại Việt Nam.',
      'Sĩ quan, hạ sĩ quan, chiến sĩ Quân đội, Công an có GPLX quân sự, Công an khi thôi phục vụ hoặc chuyển ngành được phép đổi sang GPLX dân sự.'
    ],
    conditions: [
      'GPLX phải có trong hệ thống thông tin quản lý giấy phép lái xe của Cục Cảnh sát giao thông hoặc ngành GTVT.',
      'GPLX còn thời hạn hoặc quá hạn chưa quá thời gian luật định (nếu quá hạn phải tuân theo thủ tục sát hạch phục hồi theo quy định).',
      'Người đổi GPLX không đang trong thời gian bị tước quyền sử dụng GPLX hoặc bị trừ hết 12 điểm GPLX chưa kiểm tra phục hồi.',
      'Có Giấy khám sức khỏe người lái xe (đối với đổi GPLX ô tô; GPLX mô tô A1, A không bắt buộc khám sức khỏe nếu đổi do hư hỏng hoặc sai lệch thông tin cá nhân).'
    ],
    dossier: [
      {
        id: 'd2-1',
        name: 'Đơn đề nghị đổi Giấy phép lái xe (theo mẫu quy định)',
        isOriginal: true,
        isCopy: false,
        note: 'Khai và ký nộp trực tuyến hoặc điền trực tiếp tại quầy'
      },
      {
        id: 'd2-2',
        name: 'Giấy khám sức khỏe của người lái xe do cơ sở y tế có thẩm quyền cấp',
        isOriginal: true,
        isCopy: false,
        note: 'Thời hạn không quá 06 tháng (miễn đối với đổi GPLX hạng A1, A khi đổi do hỏng/đổi thông tin)'
      },
      {
        id: 'd2-3',
        name: 'Bản sao kèm bản chính để đối chiếu của GPLX đang sử dụng',
        isOriginal: false,
        isCopy: true,
        note: 'Đối với GPLX nước ngoài: kèm bản dịch công chứng tiếng Việt hợp lệ'
      },
      {
        id: 'd2-4',
        name: 'Thẻ Căn cước / CCCD / Hộ chiếu còn thời hạn',
        isOriginal: false,
        isCopy: true,
        note: 'Hệ thống tự động tra cứu xác thực qua Cơ sở dữ liệu quốc gia về dân cư'
      },
      {
        id: 'd2-5',
        name: 'Hồ sơ quân sự/Công an (chỉ áp dụng đối với đổi GPLX quân đội, công an)',
        isOriginal: true,
        isCopy: false,
        note: 'Quyết định ra quân, chuyển ngành hoặc giấy chứng nhận công tác'
      }
    ],
    dossierCount: '01 bộ hồ sơ',
    executionMethod: {
      online: 'Nộp hồ sơ trực tuyến mức độ toàn trình trên Cổng Dịch vụ công Quốc gia hoặc Cổng Dịch vụ công Bộ Công an (nhận kết quả tại nhà qua bưu điện).',
      inPerson: 'Nộp trực tiếp tại Bộ phận Một cửa Phòng Cảnh sát giao thông Công an TP Đà Nẵng hoặc Trung tâm Hành chính TP Đà Nẵng.',
      postal: 'Trả kết quả qua dịch vụ bưu chính công ích theo yêu cầu của công dân.'
    },
    receptionPlace: [
      'Cơ sở 1 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng.',
      'Cơ sở 2 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng.'
    ],
    steps: [
      {
        step: 1,
        title: 'Chuẩn bị hồ sơ và giấy khám sức khỏe',
        description: 'Công dân đến các bệnh viện/trung tâm y tế được cấp phép để khám sức khỏe người lái xe và yêu cầu cấp mã Giấy khám sức khỏe điện tử (hoặc nhận bản giấy có dấu tròn).',
        department: 'Cơ sở y tế có thẩm quyền',
        duration: '01 buổi'
      },
      {
        step: 2,
        title: 'Nộp hồ sơ trực tuyến hoặc trực tiếp',
        description: 'Truy cập Cổng Dịch vụ công Bộ Công an, đăng nhập tài khoản VNeID cấp độ 2, điền thông tin đề nghị đổi GPLX, đính kèm ảnh chân dung và mã giấy KSK. Hoặc đến nộp trực tiếp tại Bộ phận Một cửa Phòng CSGT Đà Nẵng.',
        department: 'Cổng DVC hoặc Phòng CSGT Công an TP Đà Nẵng',
        duration: '15 - 30 phút'
      },
      {
        step: 3,
        title: 'Kiểm tra, thẩm định hồ sơ',
        description: 'Cán bộ Phòng CSGT tra cứu tính pháp lý của GPLX cũ, kiểm tra tình trạng vi phạm giao thông, kiểm tra điểm GPLX và tình trạng tước quyền sử dụng trên hệ thống toàn quốc.',
        department: 'Đội Tham mưu / Đội Đăng ký, Sát hạch - Phòng CSGT',
        duration: '01 - 03 ngày làm việc'
      },
      {
        step: 4,
        title: 'Nộp lệ phí cấp đổi GPLX',
        description: 'Công dân nhận thông báo nộp lệ phí qua tin nhắn SMS / email và thực hiện thanh toán trực tuyến qua Cổng thanh toán quốc gia.',
        department: 'Hệ thống thanh toán trực tuyến',
        duration: 'Ngay khi có thông báo'
      },
      {
        step: 5,
        title: 'Sản xuất phôi PET và trả kết quả',
        description: 'In ấn GPLX mới bằng phôi nhựa PET có lớp màng bảo an, đồng bộ tự động lên ứng dụng định danh điện tử VNeID và chuyển phát GPLX tới tận tay công dân.',
        department: 'Phòng CSGT và Đơn vị Bưu chính',
        duration: '05 ngày làm việc'
      }
    ],
    processingTime: 'Không quá 05 ngày làm việc kể từ ngày nhận đủ hồ sơ hợp lệ theo quy định.',
    fee: {
      amount: '115.000 VNĐ / lần',
      unit: 'VNĐ / lần',
      note: 'Áp dụng mức lệ phí thống nhất 115.000 VNĐ / lần cấp đổi theo quy định hiện hành.',
      legalBasis: 'Thông tư số 37/2023/TT-BTC và Thông tư số 63/2023/TT-BTC của Bộ Tài chính'
    },
    result: 'Giấy phép lái xe mới bằng vật liệu PET và đồng bộ dữ liệu số trên VNeID.',
    legalBases: [
      {
        documentName: 'Luật Trật tự, an toàn giao thông đường bộ 2024',
        documentNumber: 'Số 36/2024/QH15',
        article: 'Điều 62: Cấp, đổi, cấp lại, thu hồi giấy phép lái xe',
        effectiveDate: '01/01/2025'
      },
      {
        documentName: 'Thông tư quy định về cấp, thu hồi giấy phép lái xe của Bộ Công an',
        documentNumber: 'Thông tư số 108/2026/TT-BCA',
        article: 'Điều 20, Điều 21, Điều 22',
        effectiveDate: '2026'
      },
      {
        documentName: 'Thông tư quy định quản lý và cấp GPLX quốc tế, đổi GPLX nước ngoài',
        documentNumber: 'Thông tư số 105/2026/TT-BCA',
        article: 'Chương III: Thủ tục đổi GPLX nước ngoài',
        effectiveDate: '2026'
      }
    ],
    forms: [
      {
        id: 'f-02',
        code: 'Mau-02-DGPLX',
        name: 'Đơn đề nghị đổi Giấy phép lái xe',
        description: 'Mẫu đơn chính thức dùng cho mọi trường hợp đổi GPLX do hết hạn, hỏng, thay đổi thông tin.',
        type: 'DOCX',
        samplePreviewText: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập - Tự do - Hạnh phúc\n\nĐƠN ĐỀ NGHỊ ĐỔI GIẤY PHÉP LÁI XE\n\nKính gửi: PHÒNG CẢNH SÁT GIAO THÔNG - CÔNG AN TP ĐÀ NẴNG\n\nTôi là: ............................................. Quốc tịch: ................\nSinh ngày: ...../...../......... Giới tính: [  ] Nam  [  ] Nữ\nSố Thẻ Căn cước/CCCD/Hộ chiếu: .............................................\nNơi thường trú: ................................................................\nNơi ở hiện nay: ................................................................\nHiện đã có Giấy phép lái xe số: .................... Hạng: .................\nDo: .................................................. cấp ngày: ...../...../.....\nLý do xin đổi: [ ] Hết hạn  [ ] Hư hỏng  [ ] Đổi thông tin cá nhân  [ ] Khác\nĐề nghị được đổi sang Giấy phép lái xe hạng: ............................\nTôi xin cam đoan những điều khai trên đây là đúng sự thật và chịu trách nhiệm trước pháp luật.'
      }
    ],
    faqs: [
      {
        question: 'GPLX còn thời hạn bao lâu thì nên làm thủ tục đổi?',
        answer: 'Người dân nên nộp hồ sơ đổi GPLX trước ngày hết hạn từ 01 đến 03 tháng để bảo đảm không bị gián đoạn quyền lái xe và không rơi vào trường hợp quá hạn phải thi sát hạch lại.'
      },
      {
        question: 'Đổi GPLX trực tuyến thì có bị giữ lại bằng lái xe cũ không?',
        answer: 'Không. Khi nộp hồ sơ trực tuyến, bạn vẫn giữ và sử dụng GPLX cũ cho đến khi nhận được GPLX mới gửi về qua đường bưu điện (sau đó bạn tự cắt góc hoặc bảo lưu theo hướng dẫn).'
      }
    ],
    onlineServiceUrl: 'https://dichvucong.bocongan.gov.vn',
    isOfficial: true,
    lastUpdated: '10/11/2026',
    statusBadge: 'Dịch vụ công toàn trình'
  },
  {
    id: 'gplx-03',
    slug: 'cap-lai-giay-phep-lai-xe-bi-mat',
    code: '1.002847.000.00.00.H14',
    title: 'Cấp lại giấy phép lái xe bị mất',
    shortDescription: 'Quy trình thẩm tra, xác minh và cấp lại GPLX bị mất (còn hạn hoặc đã hết hạn, còn dữ liệu quản lý trên hệ thống, phân biệt với sát hạch quá hạn).',
    category: 'cap-lai',
    categoryLabel: 'Cấp lại GPLX mất',
    targetAudience: [
      'Người bị mất Giấy phép lái xe còn thời hạn sử dụng.',
      'Người bị mất Giấy phép lái xe nhưng thông tin đã được số hóa trên Cơ sở dữ liệu quốc gia về GPLX của Bộ Công an / GTVT.',
      'Người bị mất GPLX có thay đổi số Căn cước công dân hoặc địa chỉ thường trú.'
    ],
    conditions: [
      'GPLX bị mất phải có thông tin hợp lệ trong hệ thống quản lý cơ sở dữ liệu GPLX toàn quốc.',
      'Tên người bị mất không đang trong thời gian bị cơ quan có thẩm quyền tạm giữ hoặc tước quyền sử dụng GPLX (Phòng CSGT sẽ tra cứu xác minh dữ liệu vi phạm trên toàn quốc).',
      'Đủ thời gian xác minh theo quy định (thông thường sau 02 tháng kể từ ngày nộp đủ hồ sơ hợp lệ đối với trường hợp cấp lại GPLX mất nếu cần xác minh nghiệp vụ).',
      'Trường hợp GPLX bị mất nhưng đã hết hạn: Phải đối chiếu thời gian hết hạn để áp dụng điều kiện sát hạch lại theo quy định pháp luật.'
    ],
    dossier: [
      {
        id: 'd3-1',
        name: 'Đơn đề nghị cấp lại Giấy phép lái xe (theo mẫu quy định, có ghi rõ ngày, tháng, lý do mất)',
        isOriginal: true,
        isCopy: false,
        note: 'Cam kết rõ ràng không vi phạm, không bị tạm giữ hoặc tước GPLX'
      },
      {
        id: 'd3-2',
        name: 'Hồ sơ gốc lái xe phù hợp với GPLX bị mất (nếu còn)',
        isOriginal: true,
        isCopy: false,
        note: 'Trường hợp không còn hồ sơ gốc, cơ quan chức năng sẽ tra cứu trực tiếp trên hệ thống số'
      },
      {
        id: 'd3-3',
        name: 'Giấy khám sức khỏe của người lái xe còn giá trị trong 06 tháng',
        isOriginal: true,
        isCopy: false,
        note: 'Áp dụng cho GPLX ô tô hoặc trường hợp sát hạch lại'
      },
      {
        id: 'd3-4',
        name: 'Bản sao thẻ Căn cước / CCCD / Hộ chiếu còn thời hạn',
        isOriginal: false,
        isCopy: true,
        note: 'Mang theo bản chính để đối chiếu khi đến trực tiếp'
      }
    ],
    dossierCount: '01 bộ hồ sơ',
    executionMethod: {
      online: 'Nộp hồ sơ trực tuyến qua Cổng Dịch vụ công Bộ Công an (đối với GPLX thẻ PET đã xác thực định danh mức 2).',
      inPerson: 'Nộp trực tiếp tại Phòng Cảnh sát giao thông Công an TP Đà Nẵng để chụp ảnh trực tiếp và ký bản cam đoan mất bằng lái.',
      postal: 'Đăng ký trả kết quả qua dịch vụ bưu chính công ích sau khi hoàn thành thời gian thẩm định xác minh.'
    },
    receptionPlace: [
      'Cơ sở 1 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng.',
      'Cơ sở 2 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng.'
    ],
    steps: [
      {
        step: 1,
        title: 'Nộp hồ sơ báo mất và xin cấp lại',
        description: 'Người bị mất GPLX nộp đơn cam đoan nêu rõ hoàn cảnh mất (đánh rơi, hỏa hoạn, mất cắp) và cam đoan GPLX không bị cơ quan chức năng lập biên bản tạm giữ, tước quyền sử dụng.',
        department: 'Bộ phận tiếp nhận - Phòng CSGT Công an TP Đà Nẵng',
        duration: 'Trong ngày làm việc'
      },
      {
        step: 2,
        title: 'Tra cứu xác minh vi phạm trên hệ thống',
        description: 'Cán bộ nghiệp vụ đối chiếu dữ liệu GPLX trên hệ thống xử lý vi phạm trật tự ATGT đường bộ toàn quốc của Bộ Công an, cơ sở dữ liệu tước GPLX của Tòa án và các lực lượng chức năng.',
        department: 'Đội Xử lý vi phạm & Đội Đăng ký sát hạch - Phòng CSGT',
        duration: 'Trong thời gian quy định'
      },
      {
        step: 3,
        title: 'Thẩm tra dữ liệu quản lý giấy phép',
        description: 'Kiểm tra điểm số GPLX hiện còn trên hệ thống; trường hợp người có GPLX bị mất nhưng đã hết hạn từ 03 tháng trở lên hoặc từ 01 năm trở lên thì chuyển sang quy trình sát hạch lại theo quy định.',
        department: 'Phòng CSGT Công an TP Đà Nẵng',
        duration: 'Theo quy định nghiệp vụ'
      },
      {
        step: 4,
        title: 'Ra quyết định cấp lại GPLX',
        description: 'Sau khi có kết quả xác minh không bị tạm giữ, tước quyền sử dụng và đáp ứng đủ điều kiện, cấp thẩm quyền ra quyết định cấp lại GPLX mới có ghi số lần cấp lại.',
        department: 'Lãnh đạo Phòng CSGT Công an TP Đà Nẵng',
        duration: '05 ngày sau khi kết thúc xác minh'
      },
      {
        step: 5,
        title: 'In thẻ PET và trả kết quả',
        description: 'Cấp phát Giấy phép lái xe mới cho công dân, đồng bộ trạng thái thẻ lên ứng dụng VNeID.',
        department: 'Bộ phận Trả kết quả',
        duration: 'Theo lịch hẹn'
      }
    ],
    processingTime: '02 tháng kể từ ngày nộp đủ hồ sơ hợp lệ (thời gian xác minh tra cứu đối chiếu vi phạm toàn quốc theo quy định) đối với cấp lại không qua sát hạch.',
    fee: {
      amount: '115.000 VNĐ / lần',
      unit: 'VNĐ / lần cấp lại',
      note: 'Áp dụng mức lệ phí thống nhất 115.000 VNĐ / lần. Trường hợp phải dự thi sát hạch lại lý thuyết hoặc thực hành sẽ nộp thêm phí sát hạch theo quy định.',
      legalBasis: 'Thông tư số 37/2023/TT-BTC và Thông tư số 63/2023/TT-BTC của Bộ Tài chính'
    },
    result: 'Giấy phép lái xe mới bằng vật liệu PET (ghi nhận số lần cấp lại).',
    legalBases: [
      {
        documentName: 'Luật Trật tự, an toàn giao thông đường bộ 2024',
        documentNumber: 'Số 36/2024/QH15',
        article: 'Điều 62: Cấp, đổi, cấp lại, thu hồi giấy phép lái xe',
        effectiveDate: '01/01/2025'
      },
      {
        documentName: 'Thông tư số 108/2026/TT-BCA quy định về cấp, thu hồi GPLX',
        documentNumber: 'Thông tư 108/2026/TT-BCA',
        article: 'Điều 23: Cấp lại giấy phép lái xe bị mất',
        effectiveDate: '2026'
      }
    ],
    forms: [
      {
        id: 'f-03',
        code: 'Mau-03-CLGPLX',
        name: 'Đơn đề nghị cấp lại Giấy phép lái xe bị mất',
        description: 'Mẫu đơn có phần cam đoan tính trung thực, không bị tạm giữ hoặc xử phạt tước bằng.',
        type: 'DOCX',
        samplePreviewText: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập - Tự do - Hạnh phúc\n\nĐƠN ĐỀ NGHỊ CẤP LẠI GIẤY PHÉP LÁI XE (BỊ MẤT)\n\nKính gửi: PHÒNG CẢNH SÁT GIAO THÔNG - CÔNG AN TP ĐÀ NẴNG\n\nTôi là: ........................................... Sinh ngày: ...../...../.........\nSố Căn cước: ..................................... Ngày cấp: ...../...../.....\nNơi thường trú: ................................................................\nTôi đã được cấp Giấy phép lái xe số: ................ Hạng: ...........\nDo: ............................................. cấp ngày ...../...../.....\nLý do mất GPLX: Vào ngày ...../...../........., tại: .......................\ntôi đã làm mất Giấy phép lái xe nêu trên do: .............................\nTôi xin cam đoan: Giấy phép lái xe của tôi hiện không bị bất kỳ cơ quan có thẩm quyền nào lập biên bản tạm giữ hoặc xử phạt tước quyền sử dụng. Nếu sai sự thật tôi xin hoàn toàn chịu trách nhiệm trước pháp luật.'
      }
    ],
    faqs: [
      {
        question: 'Tại sao làm thủ tục cấp lại bằng lái xe bị mất lại mất khoảng 2 tháng xác minh?',
        answer: 'Theo quy định của Bộ Công an nhằm phòng chống gian lận (trường hợp bị cơ quan CSGT khác tạm giữ GPLX do vi phạm nhưng lại khai báo gian dối là bị mất để xin cấp bằng mới), cơ quan Công an cần gửi thông báo tra cứu xác minh dữ liệu vi phạm trên hệ thống toàn quốc trước khi cấp lại.'
      },
      {
        question: 'Nếu tìm lại được bằng lái xe cũ sau khi đã nhận bằng lái mới thì làm thế nào?',
        answer: 'GPLX cũ lúc này đã bị hủy giá trị pháp lý trên hệ thống. Bạn phải nộp lại GPLX cũ cho Phòng Cảnh sát giao thông để tiến hành tiêu hủy theo quy định, không được sử dụng song song hai bằng lái.'
      }
    ],
    onlineServiceUrl: 'https://dichvucong.bocongan.gov.vn',
    isOfficial: true,
    lastUpdated: '10/11/2026',
    statusBadge: 'Có thời gian tra cứu xác minh'
  },
  {
    id: 'gplx-04',
    slug: 'dang-ky-kiem-tra-phuc-hoi-diem-gplx',
    code: '1.002848.000.00.00.H14',
    title: 'Đăng ký kiểm tra phục hồi điểm giấy phép lái xe',
    shortDescription: 'Quy trình đăng ký kiểm tra kiến thức pháp luật trật tự ATGT đường bộ khi GPLX bị trừ hết 12 điểm theo Luật Trật tự, ATGT đường bộ 2024 và Thông tư Bộ Công an.',
    category: 'phuc-hoi-diem',
    categoryLabel: 'Phục hồi điểm GPLX',
    targetAudience: [
      'Người điều khiển phương tiện tham gia giao thông có Giấy phép lái xe bị trừ hết 12 điểm do các hành vi vi phạm hành chính về trật tự, an toàn giao thông đường bộ.',
      'Người đã chấp hành xong toàn bộ quyết định xử phạt vi phạm hành chính liên quan.'
    ],
    conditions: [
      'GPLX đã bị trừ hết 12 điểm trên hệ thống cơ sở dữ liệu quản lý của Bộ Công an.',
      'Đã chấp hành xong toàn bộ các quyết định xử phạt vi phạm hành chính phát sinh và nộp đủ tiền phạt theo quy định.',
      'Đã đủ thời hạn ít nhất 06 tháng kể từ ngày Giấy phép lái xe bị trừ hết điểm (theo khoản 2 Điều 58 Luật Trật tự, an toàn giao thông đường bộ 2024).',
      'Đạt yêu cầu bài kiểm tra nội dung kiến thức pháp luật về trật tự, an toàn giao thông đường bộ do cơ quan Cảnh sát giao thông tổ chức.'
    ],
    dossier: [
      {
        id: 'd4-1',
        name: 'Đơn đề nghị kiểm tra kiến thức pháp luật về trật tự, an toàn giao thông đường bộ để phục hồi điểm GPLX',
        isOriginal: true,
        isCopy: false,
        note: 'Theo mẫu quy định tại Thông tư 108/2026/TT-BCA'
      },
      {
        id: 'd4-2',
        name: 'Bản sao thẻ Căn cước / CCCD còn hiệu lực',
        isOriginal: false,
        isCopy: true,
        note: 'Đối chiếu tự động qua VNeID mức 2 khi nộp online'
      },
      {
        id: 'd4-3',
        name: 'Giấy chứng nhận chấp hành xong các quyết định xử phạt vi phạm hành chính (nếu có yêu cầu đối soát)',
        isOriginal: false,
        isCopy: true,
        note: 'Hệ thống tự động liên thông dữ liệu nộp phạt tại Kho bạc/Cổng DVC'
      },
      {
        id: 'd4-4',
        name: '02 ảnh 3x4 cm chụp trên phông nền màu xanh (đối với nộp trực tiếp)',
        isOriginal: true,
        isCopy: false,
        note: 'Ảnh chụp chân dung rõ nét trong vòng 06 tháng'
      }
    ],
    dossierCount: '01 bộ hồ sơ',
    executionMethod: {
      online: 'Đăng ký dự kiểm tra trực tuyến trên Cổng Dịch vụ công Bộ Công an hoặc qua ứng dụng định danh điện tử VNeID.',
      inPerson: 'Nộp hồ sơ trực tiếp tại Phòng Cảnh sát giao thông Công an TP Đà Nẵng.',
      postal: 'Thông báo kết quả đạt và cập nhật điểm số phục hồi tự động lên hệ thống số, không cần đến nhận trực tiếp.'
    },
    receptionPlace: [
      'Cơ sở 1 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng.',
      'Cơ sở 2 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng.',
      'Điểm kiểm tra kiến thức pháp luật trật tự ATGT - Trung tâm sát hạch CSGT Đà Nẵng.'
    ],
    steps: [
      {
        step: 1,
        title: 'Kiểm tra điều kiện thời gian (đủ 06 tháng)',
        description: 'Công dân tra cứu điểm GPLX trên VNeID hoặc Cổng DVC Bộ Công an. Nếu đủ 06 tháng kể từ ngày bị trừ hết điểm và đã nộp phạt xong, công dân thực hiện nộp đơn đăng ký kiểm tra.',
        department: 'Công dân thực hiện',
        duration: 'Chủ động'
      },
      {
        step: 2,
        title: 'Tiếp nhận và xếp lịch kiểm tra',
        description: 'Phòng CSGT Công an TP Đà Nẵng kiểm tra hồ sơ, thông báo lịch tham dự kiểm tra kiến thức pháp luật (ngày, giờ, địa điểm thi lý thuyết) qua tin nhắn và ứng dụng VNeID.',
        department: 'Đội Đăng ký, Sát hạch - Phòng CSGT',
        duration: 'Trong 03 ngày làm việc'
      },
      {
        step: 3,
        title: 'Tham gia bài kiểm tra lý thuyết pháp luật',
        description: 'Người có GPLX tham dự kỳ kiểm tra kiến thức pháp luật về trật tự, an toàn giao thông đường bộ trên máy tính theo bộ câu hỏi chuẩn hóa do Cục Cảnh sát giao thông ban hành.',
        department: 'Hội đồng kiểm tra Phòng CSGT',
        duration: '01 buổi kiểm tra'
      },
      {
        step: 4,
        title: 'Đánh giá kết quả kiểm tra',
        description: 'Hệ thống máy tính chấm điểm tự động. Nếu ĐẠT yêu cầu, cán bộ lập biên bản công nhận kết quả. Nếu CHƯA ĐẠT, người vi phạm được quyền đăng ký kiểm tra lại theo lịch hẹn tiếp theo.',
        department: 'Hội đồng kiểm tra',
        duration: 'Có kết quả ngay sau khi nộp bài'
      },
      {
        step: 5,
        title: 'Tự động phục hồi đủ 12 điểm trên hệ thống',
        description: 'Căn cứ kết quả đạt, cơ quan Cảnh sát giao thông cập nhật trạng thái phục hồi đủ 12 điểm vào Cơ sở dữ liệu quốc gia về giấy phép lái xe. Người dân được tiếp tục điều khiển phương tiện hợp pháp.',
        department: 'Cơ sở dữ liệu Cục CSGT & VNeID',
        duration: 'Ngay trong ngày làm việc'
      }
    ],
    processingTime: 'Giải quyết xếp lịch kiểm tra trong 05 ngày làm việc; cập nhật phục hồi điểm ngay trong ngày sau khi kiểm tra đạt yêu cầu.',
    fee: {
      amount: '115.000 VNĐ / lần',
      unit: 'VNĐ / lần',
      note: 'Áp dụng mức lệ phí 115.000 VNĐ / lần cấp đổi hoặc theo biểu phí kiểm tra kiến thức pháp luật hiện hành của Bộ Tài chính.',
      legalBasis: 'Quy định tài chính về tổ chức kiểm tra, sát hạch của Bộ Tài chính'
    },
    result: 'Thông báo kết quả đạt yêu cầu kiểm tra kiến thức pháp luật và phục hồi nguyên vẹn 12 điểm trên hệ thống dữ liệu VNeID.',
    legalBases: [
      {
        documentName: 'Luật Trật tự, an toàn giao thông đường bộ 2024',
        documentNumber: 'Số 36/2024/QH15',
        article: 'Điều 58: Điểm của giấy phép lái xe (Khoản 1, Khoản 2, Khoản 3)',
        effectiveDate: '01/01/2025'
      },
      {
        documentName: 'Thông tư quy định về trừ điểm, phục hồi điểm giấy phép lái xe của Bộ Công an',
        documentNumber: 'Thông tư số 108/2026/TT-BCA',
        article: 'Chương IV: Trình tự kiểm tra kiến thức và phục hồi điểm',
        effectiveDate: '2026'
      }
    ],
    forms: [
      {
        id: 'f-04',
        code: 'Mau-04-PHD',
        name: 'Đơn đề nghị kiểm tra kiến thức pháp luật để phục hồi điểm GPLX',
        description: 'Mẫu đơn chính thức dùng cho người có GPLX bị trừ hết 12 điểm đăng ký tham gia kiểm tra.',
        type: 'DOCX',
        samplePreviewText: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập - Tự do - Hạnh phúc\n\nĐƠN ĐỀ NGHỊ KIỂM TRA KIẾN THỨC PHÁP LUẬT VỀ TRẬT TỰ, AN TOÀN GIAO THÔNG ĐƯỜNG BỘ\n(Để phục hồi điểm Giấy phép lái xe)\n\nKính gửi: PHÒNG CẢNH SÁT GIAO THÔNG - CÔNG AN TP ĐÀ NẴNG\n\nTôi là: ........................................... Sinh ngày: ...../...../.........\nSố Căn cước: ..................................... Ngày cấp: ...../...../.....\nNơi thường trú: ................................................................\nSố điện thoại: ................................... Email: ......................\nGiấy phép lái xe số: ............................ Hạng: .....................\nNgày bị trừ hết 12 điểm: ...../...../202...\nTheo Quyết định xử phạt số: ..................... Do: ................ ban hành.\nĐến nay, tôi đã chấp hành xong toàn bộ quyết định xử phạt vi phạm hành chính và đã qua thời hạn 06 tháng kể từ ngày bị trừ hết điểm theo quy định tại Điều 58 Luật Trật tự, an toàn giao thông đường bộ 2024.\nKính đề nghị Phòng CSGT Công an TP Đà Nẵng bố trí cho tôi được tham dự kiểm tra kiến thức pháp luật trật tự ATGT đường bộ để phục hồi điểm Giấy phép lái xe.'
      }
    ],
    faqs: [
      {
        question: 'GPLX bị trừ một phần điểm (chưa hết 12 điểm) thì có cần đi thi kiểm tra không?',
        answer: 'KHÔNG. Theo quy định tại Điều 58 Luật Trật tự, an toàn giao thông đường bộ 2024, trường hợp GPLX bị trừ điểm nhưng chưa bị trừ hết 12 điểm, nếu trong thời hạn 12 tháng kể từ ngày bị trừ điểm gần nhất mà không bị trừ thêm điểm nào thì hệ thống sẽ TỰ ĐỘNG PHỤC HỒI ĐỦ 12 ĐIỂM, công dân không phải nộp đơn hay đi thi kiểm tra.'
      },
      {
        question: 'Khi bị trừ hết 12 điểm thì có được điều khiển xe ra đường không?',
        answer: 'Người có GPLX bị trừ hết điểm KHÔNG ĐƯỢC PHÉP điều khiển phương tiện tham gia giao thông đường bộ. Nếu cố tình lái xe sẽ bị xử phạt như hành vi không có Giấy phép lái xe hợp lệ.'
      }
    ],
    onlineServiceUrl: 'https://dichvucong.bocongan.gov.vn',
    isOfficial: true,
    lastUpdated: '10/11/2026',
    statusBadge: 'Quy định mới trọng tâm 2024'
  },
  {
    id: 'gplx-05',
    slug: 'dang-ky-sat-hach-khi-gplx-qua-han',
    code: '1.002849.000.00.00.H14',
    title: 'Đăng ký sát hạch khi giấy phép lái xe quá hạn',
    shortDescription: 'Quy định rõ ràng về các mốc thời gian quá hạn GPLX, nội dung sát hạch tương ứng (lý thuyết hoặc thực hành) và thủ tục đăng ký sát hạch phục hồi bằng lái.',
    category: 'qua-han',
    categoryLabel: 'GPLX quá hạn',
    targetAudience: [
      'Người có Giấy phép lái xe ô tô hoặc mô tô có thời hạn đã hết hạn sử dụng nhưng chưa thực hiện đổi theo quy định.',
      'Công dân Việt Nam, người nước ngoài cư trú hợp pháp tại TP Đà Nẵng có GPLX quá hạn có nhu cầu khôi phục giá trị sử dụng của GPLX.'
    ],
    conditions: [
      'GPLX có tên trong cơ sở dữ liệu quản lý của ngành Công an / GTVT toàn quốc.',
      'Không đang trong thời gian bị cơ quan có thẩm quyền tạm giữ hoặc tước quyền sử dụng GPLX.',
      'Có Giấy khám sức khỏe người lái xe đủ điều kiện điều khiển hạng xe tương ứng do cơ sở y tế có thẩm quyền cấp trong vòng 06 tháng.',
      'Phân loại chính xác thời gian quá hạn tính đến ngày nộp hồ sơ hợp lệ để xác định nghĩa vụ sát hạch.'
    ],
    dossier: [
      {
        id: 'd5-1',
        name: 'Đơn đề nghị đổi, cấp lại Giấy phép lái xe (ghi rõ tình trạng quá hạn)',
        isOriginal: true,
        isCopy: false,
        note: 'Theo mẫu chuẩn quy định tại Thông tư 108/2026/TT-BCA'
      },
      {
        id: 'd5-2',
        name: 'Bản sao Giấy phép lái xe quá hạn (kèm bản chính đối chiếu)',
        isOriginal: false,
        isCopy: true,
        note: 'Nếu mất cả GPLX quá hạn phải nộp đơn cam đoan mất'
      },
      {
        id: 'd5-3',
        name: 'Hồ sơ gốc lái xe (nếu có, để đối chiếu thông tin đào tạo ban đầu)',
        isOriginal: true,
        isCopy: false,
        note: 'Nếu không còn hồ sơ gốc, hệ thống số hóa tra cứu dữ liệu gốc'
      },
      {
        id: 'd5-4',
        name: 'Giấy khám sức khỏe của người lái xe do cơ sở y tế có thẩm quyền cấp (trong 06 tháng)',
        isOriginal: true,
        isCopy: false,
        note: 'Bắt buộc đối với tất cả các trường hợp đăng ký sát hạch lại'
      },
      {
        id: 'd5-5',
        name: 'Bản sao thẻ Căn cước / CCCD / Hộ chiếu còn thời hạn',
        isOriginal: false,
        isCopy: true,
        note: 'Xuất trình bản chính để đối chiếu khi hoàn thiện thủ tục'
      }
    ],
    dossierCount: '01 bộ hồ sơ',
    executionMethod: {
      online: 'Nộp hồ sơ trực tuyến bước đầu qua Cổng Dịch vụ công Bộ Công an.',
      inPerson: 'Nộp trực tiếp tại Bộ phận Một cửa Phòng Cảnh sát giao thông Công an TP Đà Nẵng để hoàn thiện hồ sơ dự sát hạch.',
      postal: 'Trả kết quả GPLX mới qua bưu điện sau khi trúng tuyển kỳ sát hạch.'
    },
    receptionPlace: [
      'Cơ sở 1 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng.',
      'Cơ sở 2 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng.'
    ],
    steps: [
      {
        step: 1,
        title: 'Xác định chính xác thời gian GPLX đã quá hạn',
        description: 'Người dân kiểm tra mặt trước GPLX (mục "Có giá trị đến / Expires") đối chiếu với ngày hiện tại để xác định số ngày quá hạn thuộc nhóm nào trong bảng phân loại pháp lý.',
        department: 'Công dân tự tra cứu hoặc dùng công cụ website',
        duration: 'Ngay lập tức'
      },
      {
        step: 2,
        title: 'Khám sức khỏe và nộp hồ sơ',
        description: 'Thực hiện khám sức khỏe tại cơ sở y tế đủ điều kiện và nộp hồ sơ đề nghị sát hạch lại tại Phòng CSGT Công an TP Đà Nẵng.',
        department: 'Phòng CSGT Công an TP Đà Nẵng',
        duration: 'Trong ngày làm việc'
      },
      {
        step: 3,
        title: 'Thẩm định hồ sơ và thông báo lịch sát hạch',
        description: 'Phòng CSGT kiểm tra tính hợp lệ của hồ sơ, đối chiếu dữ liệu vi phạm trên hệ thống toàn quốc và xếp lịch sát hạch tương ứng tại Trung tâm sát hạch lái xe.',
        department: 'Đội Đăng ký, Sát hạch - Phòng CSGT',
        duration: '05 ngày làm việc'
      },
      {
        step: 4,
        title: 'Tham gia kỳ sát hạch phục hồi',
        description: 'Thí sinh tham dự sát hạch theo đúng quy định: Quá hạn từ 30 ngày đến dưới 01 năm: Sát hạch lại lý thuyết. Quá hạn từ 01 năm trở lên: Sát hạch lại cả lý thuyết và thực hành (hình + đường trường).',
        department: 'Hội đồng sát hạch lái xe Đà Nẵng',
        duration: 'Theo lịch sát hạch triệu tập'
      },
      {
        step: 5,
        title: 'Cấp Giấy phép lái xe mới',
        description: 'Sau khi trúng tuyển sát hạch, Phòng CSGT thực hiện in ấn GPLX PET mới và trả kết quả cho công dân.',
        department: 'Bộ phận Trả kết quả Phòng CSGT',
        duration: '10 ngày làm việc sau kỳ sát hạch'
      }
    ],
    processingTime: '10 ngày làm việc kể từ ngày trúng tuyển kỳ sát hạch lại.',
    fee: {
      amount: '115.000 VNĐ / lần',
      unit: 'VNĐ / lần',
      note: 'Lệ phí cấp lại GPLX mới áp dụng mức 115.000 VNĐ / lần; chưa bao gồm phí sát hạch lý thuyết / thực hành nộp tại Trung tâm sát hạch theo quy định.',
      legalBasis: 'Thông tư số 37/2023/TT-BTC và Thông tư số 63/2023/TT-BTC của Bộ Tài chính'
    },
    result: 'Giấy phép lái xe mới bằng vật liệu PET có thời hạn sử dụng tương ứng theo Luật mới.',
    legalBases: [
      {
        documentName: 'Luật Trật tự, an toàn giao thông đường bộ 2024',
        documentNumber: 'Số 36/2024/QH15',
        article: 'Điều 61, Điều 62',
        effectiveDate: '01/01/2025'
      },
      {
        documentName: 'Thông tư quy định về sát hạch, cấp giấy phép lái xe của Bộ Công an',
        documentNumber: 'Thông tư số 108/2026/TT-BCA',
        article: 'Điều 25: Đào tạo, sát hạch đối với người có GPLX quá thời hạn sử dụng',
        effectiveDate: '2026'
      },
      {
        documentName: 'Thông tư 105/2026/TT-BCA về tiêu chuẩn sát hạch',
        documentNumber: 'Thông tư 105/2026/TT-BCA',
        article: 'Điều 14',
        effectiveDate: '2026'
      }
    ],
    forms: [
      {
        id: 'f-05',
        code: 'Mau-05-SHQH',
        name: 'Đơn đề nghị sát hạch lại do Giấy phép lái xe quá hạn',
        description: 'Biểu mẫu kê khai tình trạng quá hạn và đăng ký dự thi sát hạch lý thuyết/thực hành.',
        type: 'DOCX',
        samplePreviewText: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập - Tự do - Hạnh phúc\n\nĐƠN ĐỀ NGHỊ DỰ SÁT HẠCH LẠI GIẤY PHÉP LÁI XE\n(Do Giấy phép lái xe quá hạn sử dụng)\n\nKính gửi: HỘI ĐỒNG SÁT HẠCH - PHÒNG CSGT CÔNG AN TP ĐÀ NẴNG\n\nTôi là: ........................................... Sinh ngày: ...../...../.........\nSố Căn cước: ..................................... Ngày cấp: ...../...../.....\nNơi thường trú: ................................................................\nĐã được cấp GPLX số: ............................ Hạng: .....................\nNgày cấp: ...../...../......... Hết hạn ngày: ...../...../.........\nTính đến nay, GPLX của tôi đã quá hạn sử dụng: [     ] tháng.\nCăn cứ quy định pháp luật, tôi làm đơn này kính đề nghị Phòng CSGT Công an TP Đà Nẵng bố trí cho tôi được tham gia kỳ sát hạch phục hồi theo quy định:\n[  ] Sát hạch lại lý thuyết (quá hạn từ 30 ngày đến dưới 01 năm)\n[  ] Sát hạch lại cả lý thuyết và thực hành lái xe (quá hạn từ 01 năm trở lên)\nTôi xin chấp hành nghiêm chỉnh nội quy kỳ sát hạch.'
      }
    ],
    faqs: [
      {
        question: 'GPLX của tôi hết hạn được 15 ngày thì có phải thi lại không?',
        answer: 'KHÔNG. GPLX quá hạn dưới 30 ngày vẫn được làm thủ tục đổi bình thường như GPLX còn hạn mà không phải tham gia kỳ sát hạch lại.'
      },
      {
        question: 'GPLX quá hạn trên 01 năm thì có phải đi học lại từ đầu không?',
        answer: 'Theo quy định, người có GPLX quá hạn từ 01 năm trở lên PHẢI SÁT HẠCH LẠI CẢ LÝ THUYẾT VÀ THỰC HÀNH LÁI XE (hình và đường trường), nhưng KHÔNG BẮT BUỘC phải đi học lại khóa đào tạo từ đầu nếu còn lưu hồ sơ gốc hoặc dữ liệu trên hệ thống.'
      }
    ],
    onlineServiceUrl: 'https://dichvucong.bocongan.gov.vn',
    isOfficial: true,
    lastUpdated: '10/11/2026',
    statusBadge: 'Bảng phân loại 4 mốc thời gian'
  },
  {
    id: 'gplx-06',
    slug: 'cap-giay-phep-lai-xe-quoc-te',
    code: '1.002850.000.00.00.H14',
    title: 'Cấp giấy phép lái xe quốc tế (IDP)',
    shortDescription: 'Cấp Giấy phép lái xe quốc tế (International Driving Permit - IDP) theo Công ước Vienna 1968, cho phép công dân Việt Nam lái xe hợp pháp tại hơn 85 quốc gia.',
    category: 'quoc-te',
    categoryLabel: 'GPLX Quốc tế',
    targetAudience: [
      'Người Việt Nam hoặc người nước ngoài có thẻ thường trú tại Việt Nam đã được cấp Giấy phép lái xe quốc gia bằng vật liệu PET còn giá trị sử dụng.',
      'Người có nhu cầu ra nước ngoài học tập, công tác, du lịch, thăm thân và tự điều khiển phương tiện tại các nước tham gia Công ước Vienna 1968.'
    ],
    conditions: [
      'Đã có Giấy phép lái xe quốc gia bằng vật liệu PET do cơ quan có thẩm quyền của Việt Nam cấp còn giá trị sử dụng.',
      'Có hộ chiếu còn thời hạn sử dụng hợp lệ.',
      'Thông tin cá nhân trên GPLX quốc gia phải trùng khớp hoàn toàn với thông tin trên hộ chiếu.',
      'GPLX quốc gia không đang trong thời gian bị tước quyền sử dụng hoặc bị trừ hết điểm.'
    ],
    dossier: [
      {
        id: 'd6-1',
        name: 'Đơn đề nghị cấp Giấy phép lái xe quốc tế (theo mẫu quy định)',
        isOriginal: true,
        isCopy: false,
        note: 'Khai trực tuyến trên Cổng dịch vụ công hoặc điền tại cơ quan tiếp nhận'
      },
      {
        id: 'd6-2',
        name: 'Bản sao chụp mặt trước và mặt sau Giấy phép lái xe quốc gia bằng vật liệu PET',
        isOriginal: false,
        isCopy: true,
        note: 'Còn thời hạn sử dụng'
      },
      {
        id: 'd6-3',
        name: 'Bản sao chụp trang thông tin hộ chiếu còn giá trị sử dụng',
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
      online: 'Nộp hồ sơ trực tuyến toàn trình qua Cổng Dịch vụ công Bộ Công an hoặc Cổng Dịch vụ công Quốc gia (khuyến khích thực hiện 100% online).',
      inPerson: 'Nộp trực tiếp tại Bộ phận Một cửa Phòng Cảnh sát giao thông Công an TP Đà Nẵng.',
      postal: 'Nhận kết quả IDP tận tay qua dịch vụ chuyển phát bưu chính công ích.'
    },
    receptionPlace: [
      'Cơ sở 1 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng.',
      'Cơ sở 2 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng.'
    ],
    steps: [
      {
        step: 1,
        title: 'Đăng ký hồ sơ trực tuyến',
        description: 'Người dân truy cập Cổng DVC Bộ Công an, chọn thủ tục "Cấp giấy phép lái xe quốc tế", nhập số GPLX PET quốc gia và số hộ chiếu để hệ thống tự động kiểm tra đối chiếu dữ liệu.',
        department: 'Cổng Dịch vụ công',
        duration: '10 phút'
      },
      {
        step: 2,
        title: 'Tải lên ảnh chân dung và chữ ký số',
        description: 'Đính kèm ảnh chân dung nền trắng và tải file mẫu chữ ký của người đăng ký cấp IDP.',
        department: 'Công dân thao tác',
        duration: 'Trong bước nộp'
      },
      {
        step: 3,
        title: 'Thẩm tra nghiệp vụ và phê duyệt',
        description: 'Cán bộ Phòng CSGT đối chiếu tính xác thực của GPLX PET quốc gia, hộ chiếu và kiểm tra trạng thái vi phạm, tước quyền sử dụng trên toàn quốc.',
        department: 'Đội Tham mưu / Phòng CSGT',
        duration: '01 - 03 ngày làm việc'
      },
      {
        step: 4,
        title: 'Nộp lệ phí cấp IDP trực tuyến',
        description: 'Thanh toán lệ phí cấp Giấy phép lái xe quốc tế qua tài khoản ngân hàng hoặc ví điện tử liên kết Cổng DVC.',
        department: 'Cổng thanh toán quốc gia',
        duration: 'Ngay khi có thông báo nộp phí'
      },
      {
        step: 5,
        title: 'In ấn quyển IDP và phát chuyển kết quả',
        description: 'Cơ quan có thẩm quyền in quyển Giấy phép lái xe quốc tế khổ A6 gồm nhiều trang in bằng tiếng Việt, Anh, Pháp, Nga, Tây Ban Nha và chuyển phát đến công dân.',
        department: 'Phòng CSGT và Bưu điện Đà Nẵng',
        duration: '05 ngày làm việc'
      }
    ],
    processingTime: '05 ngày làm việc kể từ ngày nhận đủ hồ sơ hợp lệ.',
    fee: {
      amount: '115.000 VNĐ / lần cấp',
      unit: 'VNĐ / cuốn IDP',
      note: 'Mức thu lệ phí thống nhất 115.000 VNĐ / lần cấp theo quy định hiện hành.',
      legalBasis: 'Thông tư số 37/2023/TT-BTC và Thông tư số 63/2023/TT-BTC của Bộ Tài chính'
    },
    result: 'Giấy phép lái xe quốc tế (IDP) dạng quyển sổ khổ A6 theo mẫu chuẩn Công ước Vienna 1968.',
    legalBases: [
      {
        documentName: 'Công ước Vienna 1968 về Giao thông đường bộ',
        documentNumber: 'Công ước Vienna 1968',
        article: 'Điều 41 và Phụ lục 7 về Giấy phép lái xe quốc tế',
        effectiveDate: 'Áp dụng tại 85+ quốc gia thành viên'
      },
      {
        documentName: 'Luật Trật tự, an toàn giao thông đường bộ 2024',
        documentNumber: 'Số 36/2024/QH15',
        article: 'Điều 63: Giấy phép lái xe quốc tế',
        effectiveDate: '01/01/2025'
      },
      {
        documentName: 'Thông tư quy định về quản lý, cấp GPLX quốc tế của Bộ Công an',
        documentNumber: 'Thông tư số 105/2026/TT-BCA',
        article: 'Điều 5, Điều 6, Điều 7',
        effectiveDate: '2026'
      }
    ],
    forms: [
      {
        id: 'f-06',
        code: 'Mau-06-IDP',
        name: 'Đơn đề nghị cấp Giấy phép lái xe quốc tế (IDP)',
        description: 'Biểu mẫu kê khai chi tiết thông tin hộ chiếu và GPLX quốc gia phục vụ cấp IDP.',
        type: 'DOCX',
        samplePreviewText: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập - Tự do - Hạnh phúc\n\nĐƠN ĐỀ NGHỊ CẤP GIẤY PHÉP LÁI XE QUỐC TẾ\n\nKính gửi: PHÒNG CẢNH SÁT GIAO THÔNG - CÔNG AN TP ĐÀ NẴNG\n\nTôi là (chữ in hoa): ........................................................\nTên bằng tiếng Anh: ...........................................................\nNgày sinh: ...../...../......... Giới tính: [  ] Nam  [  ] Nữ\nQuốc tịch: ....................................................................\nSố Hộ chiếu: .............................. Có giá trị đến: ...../...../.....\nSố Giấy phép lái xe quốc gia: ............. Hạng: ............................\nDo: ....................................... cấp ngày: ...../...../.....\nThời hạn đến ngày: ...../...../.........\nĐịa chỉ nhận kết quả IDP: .....................................................\nSố điện thoại liên hệ: .........................................................\nTôi cam kết thông tin kê khai là hoàn toàn chính xác.'
      }
    ],
    faqs: [
      {
        question: 'Giấy phép lái xe quốc tế (IDP) có thời hạn bao lâu?',
        answer: 'Giấy phép lái xe quốc tế do Việt Nam cấp có giá trị không quá 03 năm kể từ ngày cấp và phải phù hợp với thời hạn còn lại của Giấy phép lái xe quốc gia Việt Nam.'
      },
      {
        question: 'Có được sử dụng GPLX quốc tế (IDP) để lái xe tại Việt Nam không?',
        answer: 'KHÔNG. Giấy phép lái xe quốc tế do Việt Nam cấp KHÔNG CÓ GIÁ TRỊ SỬ DỤNG trên lãnh thổ Việt Nam đối với người có quốc tịch Việt Nam. Công dân Việt Nam khi lái xe trong nước bắt buộc phải sử dụng Giấy phép lái xe quốc gia.'
      }
    ],
    onlineServiceUrl: 'https://dichvucong.bocongan.gov.vn',
    isOfficial: true,
    lastUpdated: '10/11/2026',
    statusBadge: 'Chuẩn Công ước Vienna 1968'
  },
  {
    id: 'gplx-07',
    slug: 'doi-giay-phep-lai-xe-quoc-te',
    code: '1.002851.000.00.00.H14',
    title: 'Đổi, cấp lại giấy phép lái xe quốc tế',
    shortDescription: 'Thủ tục đổi, cấp lại Giấy phép lái xe quốc tế khi IDP bị hỏng, rách nát hoặc mất theo quy định pháp luật hiện hành.',
    category: 'quoc-te',
    categoryLabel: 'GPLX Quốc tế',
    targetAudience: [
      'Công dân Việt Nam hoặc người nước ngoài đã được cấp IDP nhưng bị mất hoặc bị hư hỏng, rách nát trang sổ IDP.',
      'Người đã được cấp IDP nhưng thay đổi thông tin hộ chiếu hoặc thông tin GPLX quốc gia.'
    ],
    conditions: [
      'Đã từng được cơ quan chức năng Việt Nam cấp Giấy phép lái xe quốc tế (IDP) và có dữ liệu lưu trữ.',
      'GPLX quốc gia Việt Nam bằng vật liệu PET còn thời hạn sử dụng.',
      'Hộ chiếu còn thời hạn giá trị sử dụng hợp lệ.',
      'GPLX quốc gia không bị cơ quan chức năng tạm giữ, tước quyền sử dụng hoặc trừ hết 12 điểm.'
    ],
    dossier: [
      {
        id: 'd7-1',
        name: 'Đơn đề nghị cấp lại, đổi Giấy phép lái xe quốc tế (nêu rõ lý do mất hoặc hỏng)',
        isOriginal: true,
        isCopy: false,
        note: 'Theo mẫu quy định'
      },
      {
        id: 'd7-2',
        name: 'Bản sao chụp GPLX quốc tế cũ (đối với trường hợp đổi do hư hỏng)',
        isOriginal: false,
        isCopy: true,
        note: 'Nộp lại IDP cũ bị hỏng để thu hồi'
      },
      {
        id: 'd7-3',
        name: 'Bản sao chụp mặt trước và mặt sau GPLX quốc gia bằng vật liệu PET',
        isOriginal: false,
        isCopy: true,
        note: 'Còn thời hạn hiệu lực'
      },
      {
        id: 'd7-4',
        name: 'Bản sao trang thông tin hộ chiếu còn giá trị',
        isOriginal: false,
        isCopy: true,
        note: 'Kèm ảnh chụp chân dung số 3x4 cm nền trắng'
      }
    ],
    dossierCount: '01 bộ hồ sơ',
    executionMethod: {
      online: 'Thực hiện trực tuyến qua Cổng Dịch vụ công Bộ Công an.',
      inPerson: 'Nộp trực tiếp tại Phòng Cảnh sát giao thông Công an TP Đà Nẵng.',
      postal: 'Nhận kết quả IDP cấp lại qua dịch vụ chuyển phát bưu chính.'
    },
    receptionPlace: [
      'Cơ sở 1 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng.',
      'Cơ sở 2 - Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng.'
    ],
    steps: [
      {
        step: 1,
        title: 'Kê khai thông tin và nộp đơn',
        description: 'Công dân truy cập hệ thống DVC hoặc đến cơ quan tiếp nhận để điền đơn xin cấp lại/đổi IDP và nộp tài liệu chứng minh.',
        department: 'Cổng DVC hoặc Phòng CSGT',
        duration: 'Trong ngày'
      },
      {
        step: 2,
        title: 'Thẩm tra dữ liệu IDP đã cấp',
        description: 'Cán bộ kiểm tra dữ liệu quyển IDP đã cấp lần trước trên hệ thống quản lý tập trung của Cục CSGT và kiểm tra tính hợp lệ của GPLX quốc gia.',
        department: 'Đội Đăng ký, Sát hạch - Phòng CSGT',
        duration: '02 ngày làm việc'
      },
      {
        step: 3,
        title: 'Hủy giá trị IDP cũ (nếu mất) và in ấn IDP mới',
        description: 'Cập nhật trạng thái hủy giá trị quyển IDP cũ trên hệ thống cơ sở dữ liệu quốc tế và in quyển IDP mới.',
        department: 'Phòng CSGT Công an TP Đà Nẵng',
        duration: '02 ngày làm việc'
      },
      {
        step: 4,
        title: 'Trả kết quả IDP cho công dân',
        description: 'Bàn giao quyển IDP mới cho công dân tại quầy hoặc gửi qua đường bưu điện.',
        department: 'Bộ phận Trả kết quả',
        duration: '05 ngày làm việc'
      }
    ],
    processingTime: '05 ngày làm việc kể từ ngày nhận đủ hồ sơ hợp lệ.',
    fee: {
      amount: '115.000 VNĐ / lần',
      unit: 'VNĐ / cuốn',
      note: 'Mức thu lệ phí thống nhất 115.000 VNĐ / lần theo quy định hiện hành.',
      legalBasis: 'Thông tư số 37/2023/TT-BTC và Thông tư số 63/2023/TT-BTC của Bộ Tài chính'
    },
    result: 'Giấy phép lái xe quốc tế (IDP) mới được cấp thay thế.',
    legalBases: [
      {
        documentName: 'Công ước Vienna 1968 về Giao thông đường bộ',
        documentNumber: 'Vienna 1968 Convention',
        article: 'Điều 41',
        effectiveDate: 'Quốc tế'
      },
      {
        documentName: 'Thông tư số 105/2026/TT-BCA quy định về cấp GPLX quốc tế',
        documentNumber: 'Thông tư số 105/2026/TT-BCA',
        article: 'Điều 8: Đổi, cấp lại Giấy phép lái xe quốc tế',
        effectiveDate: '2026'
      }
    ],
    forms: [
      {
        id: 'f-07',
        code: 'Mau-07-DCLIDP',
        name: 'Đơn đề nghị đổi, cấp lại Giấy phép lái xe quốc tế',
        description: 'Biểu mẫu phục vụ đổi, cấp lại IDP khi bị mất, hỏng hoặc rách nát.',
        type: 'DOCX',
        samplePreviewText: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập - Tự do - Hạnh phúc\n\nĐƠN ĐỀ NGHỊ ĐỔI, CẤP LẠI GIẤY PHÉP LÁI XE QUỐC TẾ\n\nKính gửi: PHÒNG CẢNH SÁT GIAO THÔNG - CÔNG AN TP ĐÀ NẴNG\n\nTôi là: ........................................... Quốc tịch: ................\nSố Hộ chiếu: ..................................... Ngày cấp: ...../...../.....\nĐã được cấp Giấy phép lái xe quốc tế số: ................................\nNgày cấp: ...../...../......... Thời hạn đến: ...../...../.........\nLý do xin đổi/cấp lại: [  ] Bị mất    [  ] Bị hư hỏng, rách nát\nTôi xin cam đoan những điều khai trên là hoàn toàn chính xác.'
      }
    ],
    faqs: [
      {
        question: 'Khi đổi hộ chiếu mới thì có phải làm lại GPLX quốc tế IDP không?',
        answer: 'Nên làm thủ tục đổi hoặc cấp lại IDP để số hộ chiếu ghi trong quyển IDP trùng khớp với hộ chiếu hiện tại bạn đang sử dụng khi xuất nhập cảnh và lái xe ở nước ngoài.'
      }
    ],
    onlineServiceUrl: 'https://dichvucong.bocongan.gov.vn',
    isOfficial: true,
    lastUpdated: '10/11/2026'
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
    forms: [
      {
        id: 'f-08',
        code: 'DS-QG-VIENNA',
        name: 'Danh mục các quốc gia tham gia Công ước Vienna 1968',
        description: 'Bảng danh sách chi tiết hơn 85 quốc gia công nhận Giấy phép lái xe quốc tế do Việt Nam cấp.',
        type: 'PDF',
        samplePreviewText: 'DANH SÁCH CÁC QUỐC GIA THAM GIA CÔNG ƯỚC VIENNA 1968 VỀ GIAO THÔNG ĐƯỜNG BỘ\n(Công nhận Giấy phép lái xe quốc tế IDP do Việt Nam cấp)\n\n1. Châu Âu: Áo, Bỉ, Bulgaria, Croatia, Cộng hòa Séc, Đan Mạch, Estonia, Phần Lan, Pháp, Đức, Hy Lạp, Hungary, Ý, Hà Lan, Na Uy, Ba Lan, Bồ Đào Nha, Romania, Nga, Serbia, Slovakia, Thụy Điển, Thụy Sĩ, Ukraine...\n2. Châu Á: Hàn Quốc, Philippines, Mông Cổ, Kazakhstan, Uzbekistan, Thổ Nhĩ Kỳ, Israel, Georgia, UAE...\n3. Châu Mỹ & Châu Phi: Brazil, Cuba, Nam Phi, Tunisia, Morocco...\nLƯU Ý: Mỹ, Anh, Úc, Canada, Nhật Bản tham gia Công ước Geneva 1949, do đó IDP cấp theo Công ước Vienna 1968 không mặc nhiên được công nhận nếu không có thỏa thuận song phương.'
      }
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
