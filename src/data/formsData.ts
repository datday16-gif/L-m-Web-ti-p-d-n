import { ProcedureForm } from '../types';

export const OFFICIAL_ADMIN_FORMS: ProcedureForm[] = [
  {
    id: 'form-01',
    code: 'Mau-01/BCA-GPLX',
    name: 'Đơn đề nghị học, sát hạch để cấp giấy phép lái xe',
    description: 'Biểu mẫu phục vụ công dân đăng ký dự học và tham gia kỳ sát hạch cấp GPLX mới lần đầu các hạng.',
    type: 'DOCX',
    samplePreviewText: `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
Độc lập - Tự do - Hạnh phúc
-----------------

ĐƠN ĐỀ NGHỊ HỌC, SÁT HẠCH ĐỂ CẤP GIẤY PHÉP LÁI XE

Kính gửi: PHÒNG CẢNH SÁT GIAO THÔNG - CÔNG AN THÀNH PHỐ ĐÀ NẴNG

Họ và tên (chữ in hoa): ................................................................
Ngày, tháng, năm sinh: ....../....../............    Giới tính: [  ] Nam    [  ] Nữ
Quốc tịch: .......................................   Dân tộc: ..........................
Số Căn cước / CCCD / Hộ chiếu: ........................................................
Ngày cấp: ....../....../............   Nơi cấp: .......................................
Nơi đăng ký thường trú: ................................................................
Nơi ở hiện nay: ........................................................................
Số điện thoại: ...............................   Email: ................................

Đề nghị cho tôi được học, sát hạch để cấp giấy phép lái xe hạng: [           ]
Hiện tại đã có Giấy phép lái xe số: .................... Hạng: ........................
Do: ............................................... cấp ngày: ....../....../............

Tôi cam đoan những thông tin kê khai trên đây là hoàn toàn đúng sự thật và chịu mọi trách nhiệm trước pháp luật.

                                              Đà Nẵng, ngày ...... tháng ...... năm 202...
                                                             Người làm đơn
                                                         (Ký và ghi rõ họ tên)`
  },
  {
    id: 'form-02',
    code: 'Mau-02/BCA-GPLX',
    name: 'Đơn đề nghị đổi Giấy phép lái xe',
    description: 'Biểu mẫu dành cho người có GPLX đến hạn, bị hỏng, thay đổi thông tin căn cước hoặc đổi GPLX nước ngoài sang GPLX Việt Nam.',
    type: 'DOCX',
    samplePreviewText: `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
Độc lập - Tự do - Hạnh phúc
-----------------

ĐƠN ĐỀ NGHỊ ĐỔI GIẤY PHÉP LÁI XE

Kính gửi: PHÒNG CẢNH SÁT GIAO THÔNG - CÔNG AN THÀNH PHỐ ĐÀ NẴNG

Họ và tên (chữ in hoa): ................................................................
Sinh ngày: ....../....../............               Quốc tịch: .........................
Số Thẻ Căn cước / CCCD: ........................... Ngày cấp: ....../....../............
Nơi thường trú: ........................................................................
Nơi cư trú hiện tại: ...................................................................
Số điện thoại liên lạc: ........................... Email: .............................

Hiện đã có Giấy phép lái xe số: ................... Hạng: .............................
Do cơ quan: ....................................... cấp ngày: ....../....../............
Giá trị đến ngày: ....../....../............

Lý do xin đổi giấy phép lái xe:
[  ] Đến thời hạn đổi GPLX theo quy định
[  ] Giấy phép lái xe bị hư hỏng, rách nát
[  ] Thay đổi thông tin cá nhân (Căn cước công dân / Địa chỉ thường trú)
[  ] Đổi Giấy phép lái xe do nước ngoài cấp
[  ] Đổi Giấy phép lái xe Quân sự / Công an

Đề nghị được cấp đổi sang Giấy phép lái xe hạng: ........................................
Hình thức nhận kết quả: [  ] Trực tiếp tại Phòng CSGT    [  ] Qua bưu chính chuyển phát

Tôi xin cam đoan các thông tin kê khai là hoàn toàn chính xác.

                                              Đà Nẵng, ngày ...... tháng ...... năm 202...
                                                             Người làm đơn
                                                         (Ký và ghi rõ họ tên)`
  },
  {
    id: 'form-03',
    code: 'Mau-03/BCA-GPLX',
    name: 'Đơn đề nghị cấp lại Giấy phép lái xe (bị mất)',
    description: 'Biểu mẫu kê khai chi tiết hoàn cảnh bị mất và cam kết không bị các cơ quan chức năng tạm giữ, tước quyền sử dụng bằng lái.',
    type: 'DOCX',
    samplePreviewText: `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
Độc lập - Tự do - Hạnh phúc
-----------------

ĐƠN ĐỀ NGHỊ CẤP LẠI GIẤY PHÉP LÁI XE (DO BỊ MẤT)

Kính gửi: PHÒNG CẢNH SÁT GIAO THÔNG - CÔNG AN THÀNH PHỐ ĐÀ NẴNG

Họ và tên: .............................................................................
Sinh ngày: ....../....../............               Số CCCD: ...........................
Nơi thường trú: ........................................................................
Số điện thoại: ....................................

Tôi đã được cấp Giấy phép lái xe số: ............... Hạng: .............................
Do cơ quan: ....................................... cấp ngày: ....../....../............

Nội dung báo mất:
Vào khoảng ngày ....../....../............, tại khu vực: ................................
Tôi đã làm mất Giấy phép lái xe nêu trên do: ............................................
........................................................................................

CAM KẾT CỦA CÔNG DÂN:
Tôi xin cam đoan với Phòng Cảnh sát giao thông Công an TP Đà Nẵng: Giấy phép lái xe nêu trên của tôi hiện KHÔNG BỊ BẤT KỲ CƠ QUAN CÓ THẨM QUYỀN NÀO tạm giữ hoặc ra quyết định tước quyền sử dụng giấy phép lái xe.
Nếu phát hiện gian dối, tôi xin hoàn toàn chịu trách nhiệm trước pháp luật về hành vi khai báo sai sự thật và bị xử lý theo đúng quy định.

                                              Đà Nẵng, ngày ...... tháng ...... năm 202...
                                                             Người làm đơn
                                                         (Ký và ghi rõ họ tên)`
  },
  {
    id: 'form-04',
    code: 'Mau-04/BCA-GPLX',
    name: 'Đơn đề nghị kiểm tra kiến thức pháp luật để phục hồi điểm GPLX',
    description: 'Biểu mẫu dành cho người có GPLX bị trừ hết 12 điểm đăng ký kiểm tra kiến thức sau thời hạn 06 tháng.',
    type: 'DOCX',
    samplePreviewText: `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
Độc lập - Tự do - Hạnh phúc
-----------------

ĐƠN ĐỀ NGHỊ KIỂM TRA KIẾN THỨC PHÁP LUẬT VỀ TRẬT TỰ, AN TOÀN GIAO THÔNG ĐƯỜNG BỘ
(Để phục hồi điểm Giấy phép lái xe)

Kính gửi: HỘI ĐỒNG KIỂM TRA - PHÒNG CẢNH SÁT GIAO THÔNG CÔNG AN TP ĐÀ NẴNG

Họ và tên: .............................................................................
Sinh ngày: ....../....../............               Số Căn cước: .......................
Nơi cư trú: ............................................................................
Số điện thoại: ....................................

Giấy phép lái xe số: .............................. Hạng: .............................
Bị trừ hết 12 điểm vào ngày: ....../....../............
Theo Quyết định xử phạt vi phạm hành chính số: ..........................................
Do: ............................................... ban hành ngày ....../....../........

Tình trạng thi hành quyết định xử phạt:
- Đã nộp đủ tiền phạt vào Kho bạc Nhà nước ngày: ....../....../............
- Đã qua thời hạn 06 tháng kể từ ngày Giấy phép lái xe bị trừ hết điểm.

Kính đề nghị Phòng Cảnh sát giao thông Công an TP Đà Nẵng xem xét bố trí cho tôi được tham gia kỳ kiểm tra nội dung kiến thức pháp luật về trật tự, an toàn giao thông đường bộ theo quy định tại Điều 58 Luật Trật tự, an toàn giao thông đường bộ 2024 để được phục hồi đủ 12 điểm.

                                              Đà Nẵng, ngày ...... tháng ...... năm 202...
                                                             Người làm đơn
                                                         (Ký và ghi rõ họ tên)`
  },
  {
    id: 'form-05',
    code: 'Mau-05/BCA-GPLX',
    name: 'Đơn đề nghị dự sát hạch lại do Giấy phép lái xe quá hạn',
    description: 'Biểu mẫu đăng ký dự thi sát hạch lý thuyết / thực hành khi bằng lái quá thời hạn quy định.',
    type: 'DOCX',
    samplePreviewText: `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
Độc lập - Tự do - Hạnh phúc
-----------------

ĐƠN ĐỀ NGHỊ DỰ SÁT HẠCH LẠI GIẤY PHÉP LÁI XE QUÁ HẠN

Kính gửi: PHÒNG CẢNH SÁT GIAO THÔNG - CÔNG AN THÀNH PHỐ ĐÀ NẴNG

Họ và tên: .............................................................................
Sinh ngày: ....../....../............               Số Căn cước: .......................
Nơi đăng ký thường trú: ................................................................
Số điện thoại liên hệ: ............................

Hiện có Giấy phép lái xe số: ....................... Hạng: .............................
Cấp ngày: ....../....../............                Có giá trị đến ngày: ....../....../....
Tính đến nay đã quá hạn sử dụng: [       ] tháng.

Căn cứ quy định pháp luật về sát hạch đối với GPLX quá hạn, tôi đăng ký tham gia kỳ sát hạch:
[  ] Sát hạch lại lý thuyết (đối với trường hợp quá hạn từ 30 ngày đến dưới 01 năm)
[  ] Sát hạch lại cả lý thuyết và thực hành lái xe (đối với trường hợp quá hạn từ 01 năm trở lên)

Tôi xin chấp hành nghiêm chỉnh mọi nội quy, quy chế của kỳ sát hạch.

                                              Đà Nẵng, ngày ...... tháng ...... năm 202...
                                                             Người làm đơn
                                                         (Ký và ghi rõ họ tên)`
  }
];
