/**
 * Sidebar điều hướng chính
 * Hiển thị menu theo role: ADMIN, HEAD_OF_DEPARTMENT, LECTURER
 */
import { NavLink } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';

export default function Sidebar() {
    const { user } = useAdminAuth();

    /** Menu chung cho tất cả role */
    const commonItems = [
        { path: '/admin/profile', label: 'Tài khoản', icon: '👤' },
    ];

    /** Menu cho Admin */
    const adminItems = [
        { path: '/admin/dashboard', label: 'Tổng quan', icon: '📊' },
        { path: '/admin/subjects', label: 'Môn học', icon: '📚' },
        { path: '/admin/question-pools', label: 'Gói câu hỏi', icon: '📦' },
        { path: '/admin/questions', label: 'Câu hỏi', icon: '❓' },
        { path: '/admin/exam-matrices', label: 'Ma trận đề', icon: '📋' },
        { path: '/admin/exam-sessions', label: 'Ca thi', icon: '🕐' },
        { path: '/admin/reports', label: 'Báo cáo', icon: '📈' },
        { path: '/admin/students', label: 'Quản lý Học sinh', icon: '🎓' },
        { path: '/admin/lecturers', label: 'Quản lý Giảng viên', icon: '👨‍🏫' },
        { path: '/admin/hod-management', label: 'Quản lý Tổ trưởng BM', icon: '👔' },
        { path: '/admin/upload-images', label: 'Upload hình ảnh', icon: '🖼️' },
    ];

    /** Menu cho Tổ trưởng bộ môn (HOD) */
    const hodItems = [
        { path: '/admin/hod/dashboard', label: 'Thống kê', icon: '📊' },
        { path: '/admin/hod/classes', label: 'Lớp học', icon: '🏫' },
        { path: '/admin/hod/lecturers', label: 'Giáo viên', icon: '👨‍🏫' },
        { path: '/admin/subjects', label: 'Môn học', icon: '📚' },
        { path: '/admin/question-pools', label: 'Gói câu hỏi', icon: '📦' },
        { path: '/admin/questions', label: 'Câu hỏi', icon: '❓' },
        { path: '/admin/exam-matrices', label: 'Ma trận đề', icon: '📋' },
        { path: '/admin/exam-sessions', label: 'Ca thi', icon: '🕐' },
        { path: '/admin/reports', label: 'Báo cáo', icon: '📈' },
        { path: '/admin/students', label: 'Quản lý Học sinh', icon: '🎓' },
        { path: '/admin/upload-images', label: 'Upload hình ảnh', icon: '🖼️' },
    ];

    /** Menu cho Giáo viên (Lecturer) */
    const lecturerItems = [
        { path: '/admin/dashboard', label: 'Tổng quan', icon: '📊' },
        { path: '/admin/my-classes', label: 'Lớp phụ trách', icon: '🏫' },
        { path: '/admin/subjects', label: 'Môn học', icon: '📚' },
        { path: '/admin/question-pools', label: 'Gói câu hỏi', icon: '📦' },
        { path: '/admin/questions', label: 'Câu hỏi', icon: '❓' },
        { path: '/admin/exam-matrices', label: 'Ma trận đề', icon: '📋' },
        { path: '/admin/exam-sessions', label: 'Ca thi', icon: '🕐' },
        { path: '/admin/reports', label: 'Báo cáo', icon: '📈' },
        { path: '/admin/students', label: 'Quản lý Học sinh', icon: '🎓' },
        { path: '/admin/upload-images', label: 'Upload hình ảnh', icon: '🖼️' },
    ];

    /** Lấy danh sách menu theo role */
    const getMenuItems = () => {
        switch (user?.role) {
            case 'ADMIN':
                return [...adminItems, ...commonItems];
            case 'HEAD_OF_DEPARTMENT':
                return [...hodItems, ...commonItems];
            case 'LECTURER':
                return [...lecturerItems, ...commonItems];
            default:
                return commonItems;
        }
    };

    /** Lấy tiêu đề sidebar theo role */
    const getSidebarTitle = () => {
        switch (user?.role) {
            case 'HEAD_OF_DEPARTMENT':
                return 'Tổ trưởng BM';
            default:
                return 'Quản trị kỳ thi';
        }
    };

    const menuItems = getMenuItems();

    return (
        <aside className="w-64 bg-white border-r border-gray-200 flex-shrink-0">
            {/* Logo */}
            <div className="h-16 flex items-center px-6 border-b border-gray-200">
                <h1 className="text-lg font-semibold text-primary-800">
                    {getSidebarTitle()}
                </h1>
            </div>

            {/* Navigation */}
            <nav className="p-4 space-y-1">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-2.5 rounded text-sm font-medium transition-colors ${isActive
                                ? 'bg-primary-50 text-primary-800'
                                : 'text-gray-700 hover:bg-gray-100'
                            }`
                        }
                    >
                        <span className="text-lg">{item.icon}</span>
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}
