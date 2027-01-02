import type { LegalDocument } from '../types/index.ts';

export const INITIAL_LEGAL_DOCS: LegalDocument[] = [
  {
    id: 'doc-01',
    number: '36/2024/QH15',
    title: 'Luật Trật tự, an toàn giao thông đường bộ năm 2024',
    type: 'Luật',
    issuer: 'Quốc hội khóa XV',
    issueDate: '27/06/2024',
    effectiveDate: '01/01/2025',
    status: 'Còn hiệu lực',
    summary: 'Quy định toàn diện về quy tắc giao thông đường bộ, điều kiện phương tiện, người điều khiển phương tiện tham gia giao thông; phân hạng giấy phép lái xe mới; cơ chế 12 điểm của giấy phép lái xe và phục hồi điểm.',
    contentHighlights: [
      'Điều 57: Phân hạng giấy phép lái xe theo tiêu chuẩn mới: A1, A, B1, B, C1, C, D1, D2, D, BE, C1E, CE, D1E, D2E, DE.',
      'Điều 58: Điểm của giấy phép lái xe gồm 12 điểm; quy định trừ điểm khi vi phạm và phục hồi đủ 12 điểm sau 12 tháng không vi phạm hoặc sau khi kiểm tra đạt yêu cầu.',
      'Điều 61, 62: Đào tạo, sát hạch, cấp, đổi, cấp lại và thu hồi giấy phép lái xe.',
      'Điều 63: Cấp, quản lý và sử dụng giấy phép lái xe quốc tế.'
    ],
    downloadName: 'Luat_36_2024_QH15_Trat_Tu_ATGT_Duong_Bo.pdf'
  },
  {
    id: 'doc-02',
    number: '108/2026/TT-BCA',
    title: 'Thông tư quy định về cấp, thu hồi giấy phép lái xe; kiểm tra kiến thức phục hồi điểm giấy phép lái xe',
    type: 'Thông tư',
    issuer: 'Bộ Công an',
    issueDate: '15/01/2026',
    effectiveDate: '01/03/2026',
    status: 'Còn hiệu lực',
    summary: 'Quy định chi tiết trình tự, thủ tục cấp mới, đổi, cấp lại giấy phép lái xe; quy trình tổ chức kiểm tra kiến thức pháp luật về trật tự, an toàn giao thông đường bộ để phục hồi 12 điểm giấy phép lái xe thuộc thẩm quyền lực lượng Công an nhân dân.',
    contentHighlights: [
      'Chương II: Hồ sơ, trình tự cấp, đổi, cấp lại giấy phép lái xe tại Công an các tỉnh, thành phố trực thuộc Trung ương.',
      'Chương III: Quy định xử lý dữ liệu và tiếp nhận thủ tục đổi GPLX mức độ 4 toàn trình trên Cổng DVC Bộ Công an.',
      'Chương IV: Quy trình đăng ký, tổ chức kiểm tra lý thuyết và phục hồi điểm GPLX đối với người bị trừ hết 12 điểm.',
      'Thông tư 108/2026/TT-BCA: Bãi bỏ thành phần đơn đề nghị giấy, chuyển sang kê khai và đối soát dữ liệu điện tử qua VNeID và Cổng DVC Bộ Công an.'
    ],
    downloadName: 'Thong_tu_108_2026_TT_BCA_Cap_Doi_Phuc_Hoi_Diem_GPLX.pdf'
  },
  {
    id: 'doc-03',
    number: '105/2026/TT-BCA',
    title: 'Thông tư quy định về tiêu chuẩn sát hạch lái xe và quản lý, cấp giấy phép lái xe quốc tế',
    type: 'Thông tư',
    issuer: 'Bộ Công an',
    issueDate: '12/01/2026',
    effectiveDate: '01/03/2026',
    status: 'Còn hiệu lực',
    summary: 'Quy định các tiêu chuẩn kỹ thuật sát hạch lý thuyết, mô phỏng, thực hành trong hình và trên đường trường; thủ tục cấp, đổi, quản lý và sử dụng giấy phép lái xe quốc tế (IDP) theo Công ước Vienna 1968.',
    contentHighlights: [
      'Điều 8: Quy định về kỳ sát hạch phục hồi đối với người có GPLX quá hạn sử dụng.',
      'Điều 14: Tiêu chuẩn cơ sở vật chất, phần mềm sát hạch tự động và thiết bị chấm điểm.',
      'Điều 22: Quy trình cấp Giấy phép lái xe quốc tế trực tuyến qua cổng dịch vụ công.',
      'Danh mục các quốc gia tham gia Công ước Vienna 1968 công nhận IDP của Việt Nam.'
    ],
    downloadName: 'Thong_tu_105_2026_TT_BCA_Sat_Hach_Va_GPLX_Quoc_Te.pdf'
  },
  {
    id: 'doc-04',
    number: '37/2023/TT-BTC',
    title: 'Thông tư quy định mức thu, chế độ thu, nộp, quản lý và sử dụng phí sát hạch lái xe; lệ phí cấp bằng, chứng chỉ được hoạt động trên các loại phương tiện',
    type: 'Thông tư',
    issuer: 'Bộ Tài chính',
    issueDate: '07/06/2023',
    effectiveDate: '01/08/2023',
    status: 'Còn hiệu lực',
    summary: 'Quy định biểu mức thu phí sát hạch lái xe mô tô, ô tô và lệ phí cấp mới, cấp đổi, cấp lại Giấy phép lái xe (nay áp dụng mức lệ phí thống nhất 115.000 đồng/lần).',
    contentHighlights: [
      'Lệ phí cấp mới, cấp lại, cấp đổi giấy phép lái xe (quốc gia và quốc tế) hiện áp dụng mức thống nhất: 115.000 đồng/lần.',
      'Phí sát hạch lái xe mô tô: Sát hạch lý thuyết 60.000 đồng/lần; thực hành 70.000 đồng/lần.',
      'Phí sát hạch lái xe ô tô: Lý thuyết 100.000 đồng/lần; mô phỏng 100.000 đồng/lần; trong hình 350.000 đồng/lần; trên đường 100.000 đồng/lần.'
    ],
    downloadName: 'Thong_tu_37_2023_TT_BTC_Phi_Le_Phi_GPLX.pdf'
  },
  {
    id: 'doc-05',
    number: '63/2023/TT-BTC',
    title: 'Thông tư sửa đổi, bổ sung một số điều quy định về mức thu phí, lệ phí khuyến khích sử dụng dịch vụ công trực tuyến',
    type: 'Thông tư',
    issuer: 'Bộ Tài chính',
    issueDate: '16/10/2023',
    effectiveDate: '01/12/2023',
    status: 'Còn hiệu lực',
    summary: 'Quy định áp dụng mức thu lệ phí cấp mới, cấp lại, cấp đổi Giấy phép lái xe (quốc gia và quốc tế) còn 115.000 đồng/lần.',
    contentHighlights: [
      'Áp dụng mức thu lệ phí cấp mới, cấp lại, cấp đổi giấy phép lái xe: 115.000 đồng/lần cấp.'
    ],
    downloadName: 'Thong_tu_63_2023_TT_BTC_Giam_Le_Phi_Truc_Tuyen.pdf'
  },
  {
    id: 'doc-06',
    number: '1248/QĐ-BCA-C08',
    title: 'Quyết định công bố thủ tục hành chính mới ban hành, sửa đổi, bổ sung trong lĩnh vực cấp, quản lý giấy phép lái xe',
    type: 'Quyết định',
    issuer: 'Bộ Công an',
    issueDate: '20/01/2026',
    effectiveDate: '01/03/2026',
    status: 'Còn hiệu lực',
    summary: 'Công bố danh mục và nội dung cụ thể của các thủ tục hành chính về cấp, đổi, cấp lại, kiểm tra phục hồi điểm và sát hạch giấy phép lái xe thuộc thẩm quyền tiếp nhận, giải quyết của Công an các tỉnh, thành phố trực thuộc Trung ương.',
    contentHighlights: [
      'Công bố danh mục chuẩn hóa các thủ tục hành chính về GPLX thuộc thẩm quyền Bộ Công an.',
      'Quy chuẩn hóa thành phần hồ sơ và trình tự tiếp nhận thống nhất trên toàn quốc theo Thông tư 108/2026/TT-BCA.',
      'Bắt buộc liên thông dữ liệu khám sức khỏe điện tử và ứng dụng VNeID trong toàn bộ quy trình tiếp nhận hồ sơ.'
    ],
    downloadName: 'Quyet_dinh_1248_QD_BCA_Cong_Bo_TTHC_GPLX.pdf'
  },
  {
    id: 'doc-07',
    number: '456/QĐ-CATP-CSGT',
    title: 'Quyết định ban hành Quy chế tiếp nhận, giải quyết thủ tục hành chính về giấy phép lái xe tại Công an TP Đà Nẵng',
    type: 'Quyết định',
    issuer: 'Công an thành phố Đà Nẵng',
    issueDate: '05/02/2026',
    effectiveDate: '01/03/2026',
    status: 'Còn hiệu lực',
    summary: 'Quy định phân công nhiệm vụ của Phòng Cảnh sát giao thông, Công an các quận, huyện trong việc tiếp nhận hồ sơ, hướng dẫn công dân và trả kết quả thủ tục hành chính về GPLX trên địa bàn TP Đà Nẵng.',
    contentHighlights: [
      'Tổ chức tiếp nhận tại Trung tâm Hành chính TP Đà Nẵng và các cơ sở trực thuộc Phòng CSGT.',
      'Cam kết tỷ lệ giải quyết trước hạn và đúng hạn đạt trên 98.5%.',
      'Đường dây nóng hỗ trợ công dân 24/7 và hệ thống tra cứu tiến độ hồ sơ tự động qua tin nhắn.'
    ],
    downloadName: 'Quyet_dinh_456_CATP_Da_Nang_Tiep_Nhan_TTHC_GPLX.pdf'
  }
];
