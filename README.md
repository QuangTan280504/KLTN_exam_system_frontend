# 🖥️ Exam System — Frontend

Giao diện người dùng cho hệ thống thi trực tuyến, xây dựng với **React 19**, **Vite 7** và **Tailwind CSS 3**. Bao gồm 2 portal: **Giao diện thi cho Sinh viên** và **Trang quản trị cho Admin/Trưởng BM/Giảng viên**.

---

## 📋 Mục lục

- [Tổng quan](#tổng-quan)
- [Công nghệ sử dụng](#công-nghệ-sử-dụng)
- [Cấu trúc dự án](#cấu-trúc-dự-án)
- [Cài đặt & Chạy](#cài-đặt--chạy)
- [Biến môi trường](#biến-môi-trường)
- [Hệ thống định tuyến](#hệ-thống-định-tuyến)
- [Portal Sinh viên](#portal-sinh-viên)
- [Portal Quản trị](#portal-quản-trị)
- [Components](#components)
- [Quản lý State](#quản-lý-state)
- [Tính năng nổi bật](#tính-năng-nổi-bật)

---

## Tổng quan

Frontend cung cấp 2 giao diện chính:

**Portal Sinh viên:**
- Đăng nhập, xem danh sách ca thi, chờ thi, làm bài thi, xem kết quả
- Giao diện thi chống gian lận với bộ đếm thời gian real-time
- Tự động lưu bài và nộp bài khi hết giờ

**Portal Quản trị (`/admin`):**
- Dashboard thống kê tổng quan
- Quản lý môn học, ngân hàng câu hỏi, câu hỏi (MCQ & GROUP)
- Xây dựng ma trận đề thi và quản lý ca thi
- Quản lý người dùng (Giảng viên, Trưởng BM, Sinh viên)
- Xuất báo cáo Excel (bảng điểm, nhật ký chi tiết)
- Phân quyền theo vai trò: Admin, Trưởng Bộ môn (HOD), Giảng viên

---

## Công nghệ sử dụng

| Công nghệ | Mô tả |
|---|---|
| **React 19** | Thư viện UI component-based |
| **Vite 7** | Build tool nhanh cho development |
| **React Router DOM 7** | Client-side routing |
| **Tailwind CSS 3** | Utility-first CSS framework |
| **Axios** | HTTP client cho gọi API |
| **PostCSS + Autoprefixer** | CSS processing |
| **ESLint** | Linting JavaScript/React |

---

## Cấu trúc dự án

```
src/
├── main.jsx                       # Entry point — mount React app
├── App.jsx                        # Root component — routing configuration
├── App.css / index.css            # Global styles + Tailwind customization
│
├── pages/                         # Trang Sinh viên
│   ├── LoginPage.jsx              # Đăng nhập sinh viên
│   ├── StudentExamSessionsPage.jsx # Danh sách ca thi
│   ├── WaitingPage.jsx            # Phòng chờ (countdown)
│   ├── ExamPage.jsx               # Giao diện làm bài thi
│   └── CompletionPage.jsx         # Trang kết quả sau nộp bài
│
├── components/
│   ├── common/                    # Components dùng chung
│   │   ├── Layout.jsx             # Wrapper layout
│   │   ├── Button.jsx             # Button với variants & sizes
│   │   └── Input.jsx              # Form input với validation
│   ├── exam/                      # Components phục vụ bài thi
│   │   ├── ExamHeader.jsx         # Header cố định: tên đề, timer, thông tin SV
│   │   ├── Timer.jsx              # Đếm ngược, đổi màu cảnh báo
│   │   ├── QuestionMCQ.jsx        # Câu hỏi trắc nghiệm 4 đáp án
│   │   ├── QuestionTrueFalse.jsx  # Câu hỏi nhóm Đúng/Sai
│   │   └── QuestionNavigator.jsx  # Sidebar điều hướng câu hỏi
│   └── modals/
│       └── SubmitConfirmModal.jsx # Modal xác nhận nộp bài
│
├── context/
│   └── ExamContext.jsx            # State management cho bài thi sinh viên
│
├── services/                      # API services cho Sinh viên
│   ├── api.js                     # Axios instance (base config)
│   ├── studentAuthService.js      # Login, profile, đổi mật khẩu
│   └── examService.js             # Start exam, submit answers
│
├── utils/
│   ├── constants.js               # Hằng số
│   ├── storage.js                 # localStorage helpers
│   └── mockData.js                # Dữ liệu mock cho development
│
└── admin/                         # Portal Quản trị
    ├── components/
    │   ├── common/
    │   │   ├── Table.jsx          # Bảng dữ liệu generic
    │   │   ├── Modal.jsx          # Modal dialog (sm/md/lg/xl)
    │   │   └── Tabs.jsx           # Tab navigation
    │   ├── layout/
    │   │   ├── AdminLayout.jsx    # Layout chính (sidebar + header)
    │   │   ├── Sidebar.jsx        # Menu bên trái (theo vai trò)
    │   │   └── Header.jsx         # Header: chào mừng, vai trò, logout
    │   ├── ProtectedRoute.jsx     # Auth guard cho admin routes
    │   ├── ForceChangePasswordModal.jsx  # Đổi mật khẩu lần đầu
    │   ├── MCQForm.jsx            # Form tạo/sửa câu trắc nghiệm
    │   ├── GroupQuestionForm.jsx  # Form tạo/sửa câu nhóm Đúng/Sai
    │   ├── StudentExamDetailModal.jsx   # Chi tiết bài thi SV
    │   └── TransferStudentModal.jsx     # Chuyển SV sang ca khác
    │
    ├── context/
    │   └── AdminAuthContext.jsx   # State management xác thực admin
    │
    ├── pages/
    │   ├── AdminLoginPage.jsx     # Đăng nhập quản trị
    │   ├── Dashboard.jsx          # Tổng quan Dashboard
    │   ├── SubjectsPage.jsx       # Quản lý môn học
    │   ├── QuestionPoolsPage.jsx  # Quản lý ngân hàng câu hỏi
    │   ├── QuestionsPage.jsx      # Quản lý câu hỏi
    │   ├── ExamMatricesPage.jsx   # Quản lý ma trận đề thi
    │   ├── ExamSessionsPage.jsx   # Quản lý ca thi
    │   ├── ExamSessionDetailPage.jsx # Chi tiết ca thi
    │   ├── ReportsPage.jsx        # Báo cáo & xuất Excel
    │   ├── LecturersPage.jsx      # Quản lý Giảng viên (Admin)
    │   ├── HodManagementPage.jsx  # Quản lý Trưởng BM (Admin)
    │   ├── StudentsPage.jsx       # Quản lý Sinh viên
    │   ├── ProfilePage.jsx        # Thông tin cá nhân
    │   ├── HodDashboard.jsx       # Dashboard riêng cho TBM
    │   ├── ClassesPage.jsx        # Quản lý lớp học (HOD)
    │   └── HodLecturersPage.jsx   # Quản lý GV của TBM
    │
    └── services/                  # API services cho Quản trị
        ├── adminApi.js            # Axios instance (admin token)
        ├── adminAuthService.js    # Xác thực admin
        ├── subjectService.js      # CRUD môn học
        ├── questionPoolService.js # CRUD ngân hàng câu hỏi
        ├── questionService.js     # CRUD câu hỏi + import Excel
        ├── examMatrixService.js   # CRUD ma trận đề
        ├── examSessionService.js  # CRUD ca thi + chuyển SV
        ├── lecturerService.js     # CRUD giảng viên
        ├── studentService.js      # CRUD sinh viên + tạo hàng loạt
        ├── hodService.js          # HOD quản lý GV + thống kê
        ├── hodManagementService.js # Admin quản lý TBM
        ├── classService.js        # CRUD lớp + phân công GV
        └── reportService.js       # Tải bảng điểm & audit log
```

---

## Cài đặt & Chạy

### Yêu cầu

- **Node.js** >= 18
- **npm** hoặc **yarn**

### Cài đặt

```bash
# Cài đặt dependencies
npm install

# Chạy development server
npm run dev

# Build production
npm run build

# Preview production build
npm run preview
```

### Scripts

| Script | Mô tả |
|---|---|
| `npm run dev` | Chạy dev server với hot reload (Vite) |
| `npm run build` | Build production bundle |
| `npm run preview` | Preview bản build production |
| `npm run lint` | Kiểm tra linting với ESLint |

---

## Biến môi trường

Tạo file `.env` tại thư mục gốc frontend:

```env
VITE_API_URL=http://localhost:3000
```

| Biến | Giá trị mặc định | Mô tả |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3000` | URL API backend |

---

## Hệ thống định tuyến

### Routes Sinh viên

| Đường dẫn | Component | Mô tả |
|---|---|---|
| `/` | `LoginPage` | Đăng nhập sinh viên |
| `/exam-sessions` | `StudentExamSessionsPage` | Danh sách ca thi được phân công |
| `/waiting` | `WaitingPage` | Phòng chờ với đếm ngược |
| `/exam` | `ExamPage` | Giao diện làm bài thi |
| `/completion` | `CompletionPage` | Kết quả sau nộp bài |

### Routes Quản trị

| Đường dẫn | Component | Vai trò |
|---|---|---|
| `/admin/login` | `AdminLoginPage` | Public |
| `/admin/dashboard` | `Dashboard` | Admin, GV |
| `/admin/subjects` | `SubjectsPage` | Tất cả |
| `/admin/question-pools` | `QuestionPoolsPage` | Tất cả |
| `/admin/questions` | `QuestionsPage` | Tất cả |
| `/admin/exam-matrices` | `ExamMatricesPage` | Tất cả |
| `/admin/exam-sessions` | `ExamSessionsPage` | Tất cả |
| `/admin/exam-sessions/:id` | `ExamSessionDetailPage` | Tất cả |
| `/admin/reports` | `ReportsPage` | Tất cả |
| `/admin/lecturers` | `LecturersPage` | Admin |
| `/admin/hod-management` | `HodManagementPage` | Admin |
| `/admin/students` | `StudentsPage` | Tất cả |
| `/admin/profile` | `ProfilePage` | Tất cả |
| `/admin/hod/dashboard` | `HodDashboard` | HOD |
| `/admin/hod/classes` | `ClassesPage` | HOD |
| `/admin/hod/lecturers` | `HodLecturersPage` | HOD |

---

## Portal Sinh viên

### Luồng hoạt động

```
Đăng nhập ──> Đổi mật khẩu (lần đầu) ──> Danh sách ca thi
                                                │
                              ┌──────────────────┤
                              │                  │
                        Phòng chờ          Xem kết quả
                        (countdown)        (ca đã nộp)
                              │
                        Làm bài thi
                        (auto-start)
                              │
                        Nộp bài / Hết giờ
                              │
                        Kết quả
```

1. **Đăng nhập:** Nhập username/password → JWT token lưu localStorage. Nếu lần đầu → bắt buộc đổi mật khẩu.
2. **Danh sách ca thi:** Hiển thị trạng thái (Chưa thi / Đang thi / Đã nộp). Nút hành động thay đổi theo thời gian: disable trước 20 phút, "Chờ thi" trong 20 phút trước giờ, "Vào thi" khi đến giờ.
3. **Phòng chờ:** Đếm ngược thời gian thực → tự động bắt đầu khi hết countdown.
4. **Làm bài thi:** Giao diện 2 cột — khu vực câu hỏi (70%) + panel điều hướng (30%). Timer cố định trên header. Tự động lưu mỗi 30s. Tự động nộp khi hết giờ.
5. **Kết quả:** Hiển thị thời gian nộp, điểm số (nếu GV cho phép), số câu MCQ đúng + GROUP đúng.

### Loại câu hỏi

- **Trắc nghiệm (MCQ):** 4 đáp án radio button (A, B, C, D)
- **Nhóm Đúng/Sai (GROUP):** Đề bài gốc + 4 mệnh đề con, mỗi mệnh đề chọn Đúng/Sai

---

## Portal Quản trị

### Phân quyền giao diện theo vai trò

**Admin** — toàn quyền:
- Dashboard thống kê, Quản lý môn học, Ngân hàng câu hỏi, Câu hỏi
- Ma trận đề, Ca thi, Báo cáo
- Quản lý Giảng viên, Trưởng BM, Sinh viên

**Trưởng Bộ môn (HOD):**
- Dashboard riêng với biểu đồ điểm trung bình
- Quản lý lớp học (CRUD + phân công GV)
- Quản lý GV thuộc bộ môn
- Môn học, Ngân hàng câu hỏi, Câu hỏi, Ma trận đề, Ca thi, Báo cáo, Sinh viên

**Giảng viên:**
- Dashboard tổng quan
- Môn học, Ngân hàng câu hỏi (private), Câu hỏi, Ma trận đề, Ca thi, Báo cáo, Sinh viên

### Tính năng quản trị chính

| Tính năng | Mô tả |
|---|---|
| **Quản lý Môn học** | CRUD môn học với tên, mã, mô tả |
| **Ngân hàng câu hỏi** | Tạo ngân hàng theo môn, import câu hỏi từ Excel, phân quyền public/private |
| **Quản lý câu hỏi** | Tạo câu MCQ (4 đáp án) và GROUP (4 mệnh đề Đ/S), 3 mức nhận thức, lọc & phân trang |
| **Ma trận đề thi** | Cấu hình rules lấy câu hỏi theo ngân hàng + mức nhận thức, tính điểm dự kiến |
| **Ca thi** | Tạo ca thi: chọn ma trận, lớp, thời gian. Publish DRAFT → ACTIVE tự gán SV |
| **Chi tiết ca thi** | Xem danh sách SV, điểm, trạng thái. Xem chi tiết từng bài thi. Chuyển SV vắng |
| **Báo cáo** | Tải bảng điểm và nhật ký chi tiết dạng Excel |
| **Quản lý người dùng** | CRUD GV/TBM/SV, reset mật khẩu, tạo SV hàng loạt (paste text) |
| **HOD Dashboard** | Thống kê: số lớp, GV, ca thi, biểu đồ điểm TB theo ca |

---

## Components

### Common Components

| Component | Props chính | Mô tả |
|---|---|---|
| `Button` | `variant`, `size`, `fullWidth`, `loading` | Button đa dạng: primary/secondary/outline/danger, sm/md/lg |
| `Input` | `label`, `error`, `type` | Input field với label và hiển thị lỗi |
| `Layout` | `children` | Wrapper layout cơ bản |

### Exam Components

| Component | Mô tả |
|---|---|
| `ExamHeader` | Header cố định: tên ca thi, bộ đếm ngược, SBD + tên sinh viên |
| `Timer` | Đếm ngược, chuyển vàng khi < 10 phút, đỏ khi < 5 phút |
| `QuestionMCQ` | Render câu hỏi trắc nghiệm với 4 radio buttons |
| `QuestionTrueFalse` | Render câu hỏi nhóm: đề bài + 4 mệnh đề, mỗi mệnh đề có Đúng/Sai |
| `QuestionNavigator` | Lưới điều hướng câu hỏi: đã trả lời / chưa trả lời / đang xem |
| `SubmitConfirmModal` | Modal xác nhận nộp bài: hiện tổng / đã trả lời / chưa trả lời |

### Admin Components

| Component | Mô tả |
|---|---|
| `Table` | Bảng dữ liệu generic với cột cấu hình, actions, empty state |
| `Modal` | Dialog modal responsive (sm/md/lg/xl), close button, scroll |
| `Tabs` | Navigation tab với active state |
| `AdminLayout` | Layout: sidebar + header + content, modal đổi MK lần đầu |
| `Sidebar` | Menu sidebar theo vai trò (Admin full, HOD hod-specific, GV subset) |
| `MCQForm` | Form tạo/sửa MCQ: nội dung, mức nhận thức, 4 đáp án, đáp án đúng |
| `GroupQuestionForm` | Form tạo/sửa GROUP: đề bài + 4 mệnh đề con với Đúng/Sai |
| `StudentExamDetailModal` | Chi tiết bài thi: từng câu, đáp án đã chọn vs đúng, color-coded |
| `TransferStudentModal` | Chuyển SV vắng sang ca tương đương |

---

## Quản lý State

### ExamContext (Sinh viên)

Quản lý toàn bộ state liên quan đến bài thi:

| State | Mô tả |
|---|---|
| `studentExam` | Thông tin bài thi (ID, session, snapshot) |
| `session` | Thông tin ca thi (tên, thời gian, cài đặt) |
| `examSnapshot` | Đề thi đã xáo trộn (các câu hỏi) |
| `answers` | Câu trả lời: `mcq_answers` + `group_answers` |
| `currentQuestionIndex` | Câu hỏi đang hiển thị |
| `timeRemaining` | Thời gian còn lại (giây) |

**Methods:** `loginStudent()`, `startExam()`, `setMCQAnswer()`, `setGroupAnswer()`, `navigateToQuestion()`, `clearExamData()`

**Thời gian tính theo đồng hồ toàn cục:** Thời gian còn lại = `endTime` của ca thi − hiện tại → sinh viên vào trễ sẽ bị mất thời gian.

### AdminAuthContext (Quản trị)

Quản lý xác thực admin:

| State | Mô tả |
|---|---|
| `user` | Thông tin người dùng đăng nhập |
| `isAuthenticated` | Trạng thái đã xác thực |
| `loading` | Trạng thái loading |

**Methods:** `login()`, `logout()`, `updateUser()`

---

## Tính năng nổi bật

### Chống gian lận khi thi

- Chặn click phải (context menu)
- Chặn sao chép (Ctrl+C, copy)
- Chặn DevTools (F12, Ctrl+Shift+I, Ctrl+Shift+J)
- Chặn xem mã nguồn (Ctrl+U)
- Phát hiện chuyển tab (visibility change) → cảnh báo

### Tự động lưu & nộp bài

- Câu trả lời được lưu vào localStorage mỗi 30 giây
- Tự động nộp bài khi hết thời gian
- Khôi phục bài thi nếu tải lại trang

### Đổi mật khẩu bắt buộc

- Cả sinh viên và admin user phải đổi mật khẩu khi đăng nhập lần đầu
- Modal ForceChangePassword hiển thị tự động

### Giao diện Responsive

- Tailwind CSS 3 với custom color palette
- Responsive grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-4`)
- Font hệ thống (system-ui) + Inter
- Định dạng ngày giờ tiếng Việt (`vi-VN`)

### Import/Export

- Import câu hỏi từ file Excel (.xlsx)
- Export bảng điểm, nhật ký chi tiết, bài thi sinh viên dạng Excel
- Tạo sinh viên hàng loạt từ text paste (mã SV, tên, lớp)

### Hiển thị điểm linh hoạt

- Cấu hình per-session: GV quyết định sinh viên có thấy điểm ngay hay không
- Toggle `showScore` khi tạo ca thi