import type { FAQItem } from '../types/index.ts';

export const INITIAL_FAQS: FAQItem[] = [
  {
    id: 'faq-01',
    category: 'Điểm GPLX & Phục hồi điểm',
    question: 'Quy định 12 điểm giấy phép lái xe theo Luật mới hoạt động như thế nào?',
    answer: 'Theo Điều 58 Luật Trật tự, an toàn giao thông đường bộ 2024, mỗi Giấy phép lái xe có 12 điểm. Khi người lái xe thực hiện hành vi vi phạm trật tự, an toàn giao thông đường bộ có mức phạt trừ điểm thì hệ thống sẽ tự động trừ số điểm tương ứng (trừ 1, 2, 3, 4, 6 hoặc 10 điểm tùy theo mức độ vi phạm). Nếu trong thời hạn 12 tháng kể từ ngày bị trừ điểm gần nhất mà không bị trừ thêm điểm nào thì giấy phép lái xe được phục hồi đủ 12 điểm.',
    relatedProcedureSlug: 'dang-ky-kiem-tra-phuc-hoi-diem-gplx'
  },
  {
    id: 'faq-02',
    category: 'Điểm GPLX & Phục hồi điểm',
    question: 'Khi nào thì được đăng ký kiểm tra phục hồi điểm khi bị trừ hết 12 điểm?',
    answer: 'Người có Giấy phép lái xe bị trừ hết 12 điểm phải chấp hành xong toàn bộ quyết định xử phạt vi phạm hành chính phát sinh và PHẢI ĐỦ THỜI HẠN ÍT NHẤT 06 THÁNG kể từ ngày bị trừ hết điểm mới được đăng ký tham gia kiểm tra nội dung kiến thức pháp luật về trật tự, an toàn giao thông đường bộ. Sau khi kiểm tra đạt yêu cầu sẽ được phục hồi đủ 12 điểm.',
    relatedProcedureSlug: 'dang-ky-kiem-tra-phuc-hoi-diem-gplx'
  },
  {
    id: 'faq-03',
    category: 'GPLX Quá hạn',
    question: 'Bằng lái xe quá hạn bao lâu thì phải thi lại lý thuyết, bao lâu thi lại cả thực hành?',
    answer: 'Theo quy định pháp luật hiện hành:\n- Quá hạn dưới 30 ngày: Được làm thủ tục cấp đổi bình thường, không phải sát hạch lại.\n- Quá hạn từ 30 ngày đến dưới 01 năm: Phải tham dự kỳ sát hạch lại phần lý thuyết trên máy tính.\n- Quá hạn từ 01 năm trở lên: Phải tham dự kỳ sát hạch lại cả lý thuyết và thực hành lái xe (gồm thực hành trong hình và trên đường giao thông công cộng).',
    relatedProcedureSlug: 'dang-ky-sat-hach-khi-gplx-qua-han'
  },
  {
    id: 'faq-04',
    category: 'Mất GPLX',
    question: 'Bị mất Giấy phép lái xe thì có phải thi sát hạch lại từ đầu không?',
    answer: 'Nếu Giấy phép lái xe bị mất còn thời hạn sử dụng hoặc quá hạn dưới 30 ngày và có dữ liệu lưu trữ hợp lệ trên hệ thống của Bộ Công an, đồng thời không bị cơ quan chức năng tạm giữ hoặc tước quyền sử dụng thì bạn KHÔNG PHẢI THI LẠI mà được cấp lại bằng lái sau thời gian thẩm tra, xác minh (khoảng 02 tháng).',
    relatedProcedureSlug: 'cap-lai-giay-phep-lai-xe-bi-mat'
  },
  {
    id: 'faq-05',
    category: 'Đổi GPLX',
    question: 'Thủ tục đổi Giấy phép lái xe trực tuyến cần chuẩn bị những giấy tờ gì?',
    answer: 'Bạn chỉ cần chuẩn bị: (1) Mã Giấy khám sức khỏe điện tử (hoặc bản scan KSK có dấu tròn); (2) Ảnh chân dung 3x4 cm nền trắng chuẩn quốc tế; (3) Tài khoản VNeID cấp độ 2; (4) Ảnh chụp 2 mặt GPLX cũ và thẻ Căn cước. Sau khi hoàn tất nộp hồ sơ và thanh toán lệ phí 115.000 VNĐ, bằng lái mới sẽ được bưu điện giao về tận nhà.',
    relatedProcedureSlug: 'doi-giay-phep-lai-xe'
  },
  {
    id: 'faq-06',
    category: 'GPLX Quốc tế',
    question: 'Người có Giấy phép lái xe quốc tế (IDP) khi lái xe ở nước ngoài cần lưu ý gì?',
    answer: 'BẮT BUỘC PHẢI MANG THEO ĐỒNG THỜI cả quyển IDP và Giấy phép lái xe quốc gia Việt Nam bằng thẻ PET còn hạn sử dụng. Nếu chỉ mang mỗi IDP mà không có bằng lái Việt Nam thì IDP sẽ không có giá trị pháp lý và bị phạt như hành vi không có bằng lái.',
    relatedProcedureSlug: 'su-dung-giay-phep-lai-xe-quoc-te'
  },
  {
    id: 'faq-07',
    category: 'Phân hạng GPLX mới',
    question: 'Bằng lái xe máy A1 theo Luật 2024 có gì khác so với trước đây?',
    answer: 'Theo Luật Trật tự, an toàn giao thông đường bộ 2024, hạng A1 cấp cho người lái xe mô tô hai bánh có dung tích xi-lanh đến 125 cm3 hoặc có công suất động cơ điện đến 11 kW (trước đây là đến 175 cm3). Xe mô tô trên 125 cm3 hoặc công suất trên 11 kW sẽ thuộc hạng A. Các bằng lái A1 đã cấp trước ngày Luật có hiệu lực vẫn tiếp tục được sử dụng theo thời hạn và quy định chuyển tiếp.',
    relatedProcedureSlug: 'cap-giay-phep-lai-xe-lan-dau'
  },
  {
    id: 'faq-08',
    category: 'Khám sức khỏe',
    question: 'Giấy khám sức khỏe người lái xe có giá trị trong bao lâu và khám ở đâu tại Đà Nẵng?',
    answer: 'Giấy khám sức khỏe có giá trị trong 06 tháng kể từ ngày ký kết luận. Tại TP Đà Nẵng, công dân có thể khám tại Bệnh viện Đà Nẵng, Bệnh viện C Đà Nẵng, Bệnh viện 199 - Bộ Công an, Trung tâm Y tế các quận Hải Châu, Thanh Khê, Sơn Trà, Cẩm Lệ, Ngũ Hành Sơn, Liên Chiểu... và yêu cầu cấp mã liên thông dữ liệu điện tử lên Cổng DVC.',
    relatedProcedureSlug: 'doi-giay-phep-lai-xe'
  }
];
