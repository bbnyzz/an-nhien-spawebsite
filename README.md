# An Nhiên Spa

Mở index.html bằng Chrome hoặc Edge. Trên máy tính, chọn Đăng nhập cạnh giỏ hàng. Trên màn hình nhỏ, chọn biểu tượng người dùng. Dùng email hoặc số điện thoại và mật khẩu trong mã nguồn ban đầu. Hệ thống tự mở trang khách hàng, nhân viên hoặc quản trị theo hồ sơ. Để đổi tài khoản, đăng xuất ở trang cá nhân hoặc menu quản lý.

Khách có thể xem dịch vụ, chọn giờ và đặt lịch. Khi đăng nhập lại với vai trò nhân viên hoặc quản trị trên cùng thiết bị và trình duyệt, bạn có thể xem lịch vừa tạo. Dữ liệu thao tác chỉ lưu trong trình duyệt. Yêu cầu quên mật khẩu được lưu tại mục Tin nhắn của quản trị viên. Không có email, giao dịch hoặc thanh toán thật.

Bản HTML dùng cho trình diễn ngoại tuyến. Không sử dụng thông tin cá nhân hay mật khẩu thật. Việc kiểm tra mật khẩu và phân vai chạy trong trình duyệt, không dùng làm hệ thống xác thực cho dịch vụ công khai. Bản mới dùng vùng lưu trữ riêng, không nhập lịch sử đã thay đổi ở bản trước.

## Chỉnh sửa mã nguồn

Mở thư mục source. Dùng Node.js 22.12 trở lên. Chạy npm ci rồi npm run dev. Chạy npm run lint để kiểm tra TypeScript và npm run build để tạo lại index.html ở thư mục gốc. Thư mục dist chứa bản tĩnh. Thư mục licenses chứa giấy phép phần mềm và phông chữ.

## Đăng lên GitHub Pages

1. Giải nén gói và tải các tệp bên trong lên nhánh main. Tệp index.html ở cấp ngoài cùng đã gói sẵn hình ảnh, phông chữ và ứng dụng. Thư mục source chứa mã nguồn để chỉnh sửa về sau.
2. Vào Settings → Pages → Build and deployment. Chọn Deploy from a branch, nhánh main và thư mục / (root), sau đó bấm Save.
3. Đợi GitHub triển khai xong rồi vào Settings → Pages và chọn Visit site. Kiểm tra trang chủ, đăng nhập và đặt lịch.
4. Khi sửa mã, chạy npm run build trong thư mục source và đưa tệp index.html mới ở cấp ngoài cùng lên GitHub cùng phần mã thay đổi.

Đây là bản demo. Mọi người có thể xem mã phía trình duyệt. Chỉ dùng tài khoản thử và dữ liệu giả lập. Mỗi trình duyệt lưu dữ liệu riêng. Không dùng để nhận lịch hoặc thanh toán thật.
