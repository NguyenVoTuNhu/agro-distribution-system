# Agro Distribution System

## Tổng quan cấu trúc dự án

```
agro-distribution-system/
│
├── backend/
├── frontend/
├── docker/
├── docs/
├── .env
├── docker-compose.yml
└── README.md
```

## Yêu cầu

- Node.js >= 18
- npm >= 9
- MySQL hoặc Docker nếu muốn chạy hệ thống với container

## Cách khởi tạo dự án

1. Mở terminal tại thư mục gốc dự án `agro-distribution-system`
2. Cài đặt backend:
   ```bash
   cd backend
   npm install
   ```
3. Cài đặt frontend:
   ```bash
   cd ../frontend
   npm install
   ```

## Chạy dự án

1. Mở terminal 1, chuyển vào thư mục backend và chạy:
   ```bash
   cd backend
   npm run dev
   ```
   - Backend mặc định chạy tại `http://localhost:3000`

2. Mở terminal 2, chuyển vào thư mục frontend và chạy:
   ```bash
   cd frontend
   npm run dev
   ```
   - Frontend mặc định chạy tại `http://localhost:5173`

3. Nếu muốn dùng file môi trường, tạo hoặc cập nhật file `.env` ở thư mục gốc với các biến:
   - `DB_HOST` (mặc định `localhost`)
   - `DB_USER` (mặc định `root`)
   - `DB_PASSWORD`
   - `DB_NAME` (mặc định `app_db`)
   - `DB_PORT` (mặc định `3306`)

4. Truy cập giao diện người dùng tại `http://localhost:5173` và gọi API backend tại `http://localhost:3000`

## Chạy bằng Docker Compose

Docker Compose hiện khởi động backend, frontend và MySQL container.

1. Mở terminal tại thư mục gốc `agro-distribution-system`
2. Khởi động Docker Compose:
   ```bash
docker compose up --build
```

3. Truy cập sau khi mọi container đã sẵn sàng:
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:3000/api`
   - phpMyAdmin: `http://localhost:8081`

4. MySQL container dùng cấu hình:
   - Host trong Docker: `db`
   - Port trên host: `3307`
   - Database: `agro_db`
   - User: `root`
   - Password: `example`

> Lưu ý: MySQL không phải dịch vụ HTTP, vì vậy bạn không thể mở `http://localhost:3307` trong trình duyệt. Dùng phpMyAdmin tại `http://localhost:8081` hoặc công cụ quản lý DB như DBeaver/MySQL Workbench.

### Nếu bạn muốn dùng XAMPP/WAMP thay vì MySQL container

- Không cần service `db` trong Docker Compose.
- Nếu bạn chạy backend trên máy Windows (native), dùng `DB_HOST=localhost` và `DB_PORT=3306` trong file `.env`.
- Nếu bạn chạy backend trong Docker nhưng MySQL chạy trên host Windows, dùng `DB_HOST=host.docker.internal` trong file `.env`.

Ví dụ `.env` khi dùng XAMPP/WAMP và backend native:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=example
DB_NAME=agro_db
DB_PORT=3306
NODE_ENV=development
```

Ví dụ `.env` khi dùng XAMPP/WAMP và backend Docker:

```env
PORT=3000
DB_HOST=host.docker.internal
DB_USER=root
DB_PASSWORD=example
DB_NAME=agro_db
DB_PORT=3306
NODE_ENV=development
```

Nếu Docker build gặp lỗi dependency tree trong frontend, thử mở terminal vào thư mục `frontend` và chạy:

```bash
npm install --legacy-peer-deps
```

Sau khi chạy xong:

- Backend sẵn sàng tại `http://localhost:3000`
- Frontend sẵn sàng tại `http://localhost:5173`

## Đẩy lên GitHub

1. Tạo repository mới trên GitHub.
2. Trong thư mục gốc dự án `agro-distribution-system`, khởi tạo git:
   ```bash
git init
   ```
3. Thêm file và commit lần đầu:
   ```bash
git add .
git commit -m "Initial project structure"
   ```
4. Kết nối với remote GitHub và đẩy code:
   ```bash
git remote add origin https://github.com/<your-username>/<your-repo>.git
git branch -M main
git push -u origin main
   ```

## Cập nhật code từ GitHub

1. Lấy thay đổi mới nhất từ remote:
   ```bash
git pull origin main
   ```
2. Thêm thay đổi cục bộ vào commit:
   ```bash
git add .
git commit -m "Mô tả thay đổi"
   ```
3. Đẩy thay đổi lên GitHub:
   ```bash
git push origin main
   ```

## Mục tiêu

Hệ thống phục vụ các actor chính sau:

- Khách hàng (đại lý)
- Nhân viên kho
- Nhân viên bán hàng
- Ban giám đốc
- Quản trị viên
- Nhân viên kế toán
- Nhân viên marketing
- Nhân viên quản lý sản phẩm

## Frontend architecture

Frontend thiết kế theo cấu trúc feature-based để dễ mở rộng và bảo trì.

### Các module chính

- `auth`: xử lý đăng nhập, đăng xuất, thay đổi mật khẩu, xem thông tin tài khoản.
- `products`: quản lý sản phẩm, xem danh sách, xem chi tiết.
- `orders`: đặt hàng, giỏ hàng, thanh toán, theo dõi đơn hàng, lịch sử, hủy đơn, in hoá đơn.
- `inventory`: quản lý tồn kho, tra cứu sản phẩm, tạo phiếu yêu cầu nhập hàng.
- `dashboard`: báo cáo tổng quan cho ban giám đốc.
- `ai-advisor`: tư vấn sản phẩm AI (tương lai).

### Dịch vụ toàn cục

- `services/apiClient.js`: cấu hình Axios.
- `services/authService.js`: gọi API auth.
- `services/socket.js`: socket realtime (tương lai).

### Routing và store

- `routes/`: định tuyến gốc và bảo vệ routes.
- `store/`: quản lý trạng thái toàn cục.

## Use case mapping

### 2.1 Khách hàng (Đại lý)
- Đăng nhập/Đăng xuất
- Đổi mật khẩu
- Xem thông tin tài khoản
- Thêm sản phẩm vào giỏ hàng, đặt hàng, thanh toán hết/cho sau
- Theo dõi đơn hàng, xem lịch sử, hủy đơn, in hoá đơn
- Tìm kiếm sản phẩm, xem chi tiết sản phẩm
- Tư vấn sản phẩm AI

### 2.2 Nhân viên kho
- Đăng nhập/Đăng xuất
- Điều phối vận chuyển
- Quản lý tồn kho, ghi log
- Tra cứu thông tin hàng hoá
- Tạo phiếu yêu cầu nhập hàng

### 2.3 Nhân viên bán hàng
- Đăng nhập/Đăng xuất
- Tạo tài khoản khách hàng
- Quản lý thông tin đại lý
- Theo dõi trạng thái đơn
- Đặt đơn hàng, xác nhận/hủy đơn

### 2.4 Ban giám đốc
- Đăng nhập/Đăng xuất
- Dashboard tổng quan
- Xem báo cáo doanh thu và sản lượng
- Duyệt phiếu yêu cầu nhập hàng

### 2.5 Quản trị viên
- Đăng nhập/Đăng xuất
- Tạo, sửa, khoá tài khoản
- Phân quyền

### 2.6 Nhân viên kế toán
- Đăng nhập/Đăng xuất
- Báo cáo doanh thu
- Quản lý công nợ đại lý

### 2.7 Nhân viên marketing
- Đăng nhập
- Tạo chương trình khuyến mãi
- Tạo bài đăng hướng dẫn kỹ thuật

### 2.8 Nhân viên quản lý sản phẩm
- Đăng nhập/Đăng xuất
- CRUD sản phẩm
