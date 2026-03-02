/**
 * Trang quản lý giáo viên dành cho Tổ trưởng bộ môn (HOD)
 * Chức năng: Xem danh sách, thêm, sửa, xóa, reset mật khẩu giáo viên
 */
import { useState, useEffect } from 'react';
import { hodService } from '../services/hodService';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import ImportExcelButton from '../components/common/ImportExcelButton';

export default function HodLecturersPage() {
    const [lecturers, setLecturers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLecturer, setEditingLecturer] = useState(null);
    const [formData, setFormData] = useState({ fullName: '', email: '', phone: '' });
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        loadLecturers();
    }, []);

    /** Tải danh sách giáo viên */
    const loadLecturers = async () => {
        try {
            setLoading(true);
            const data = await hodService.getLecturers();
            setLecturers(data);
        } catch (error) {
            console.error('Lỗi tải danh sách GV:', error);
            setError('Không thể tải danh sách Giáo viên');
        } finally {
            setLoading(false);
        }
    };

    /** Mở modal tạo giáo viên mới */
    const handleCreate = () => {
        setEditingLecturer(null);
        setFormData({ fullName: '', email: '', phone: '' });
        setError('');
        setSuccessMessage('');
        setIsModalOpen(true);
    };

    /** Mở modal chỉnh sửa giáo viên */
    const handleEdit = (lecturer) => {
        setEditingLecturer(lecturer);
        setFormData({
            fullName: lecturer.fullName,
            email: lecturer.email,
            phone: lecturer.phone || '',
        });
        setError('');
        setSuccessMessage('');
        setIsModalOpen(true);
    };

    /** Xóa giáo viên */
    const handleDelete = async (lecturer) => {
        if (!confirm(`Bạn có chắc muốn xóa tài khoản Giáo viên "${lecturer.fullName}"?`)) return;
        try {
            await hodService.deleteLecturer(lecturer.id);
            await loadLecturers();
            alert('Xóa Giáo viên thành công');
        } catch (error) {
            alert('Không thể xóa: ' + (error.response?.data?.message || error.message));
        }
    };

    /** Reset mật khẩu giáo viên */
    const handleResetPassword = async (lecturer) => {
        if (!confirm(`Reset mật khẩu cho "${lecturer.fullName}" về 123456789?`)) return;
        try {
            const result = await hodService.resetLecturerPassword(lecturer.id);
            alert(`${result.message}\nMật khẩu mặc định: ${result.defaultPassword}`);
        } catch (error) {
            alert('Không thể reset: ' + (error.response?.data?.message || error.message));
        }
    };

    /** Submit form tạo/sửa giáo viên */
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');

        try {
            if (editingLecturer) {
                await hodService.updateLecturer(editingLecturer.id, formData);
                setIsModalOpen(false);
                await loadLecturers();
                alert('Cập nhật Giáo viên thành công');
            } else {
                const result = await hodService.createLecturer(formData);
                setSuccessMessage(
                    `Tạo thành công!\nMật khẩu mặc định: ${result.defaultPassword}\n\nEmail: ${formData.email}\nPassword: ${result.defaultPassword}\n\nVui lòng thông báo cho Giáo viên.`,
                );
                await loadLecturers();
            }
        } catch (error) {
            setError(error.response?.data?.message || 'Có lỗi xảy ra');
        }
    };

    /** Cấu hình cột cho bảng */
    const columns = [
        { header: 'Họ tên', accessor: 'fullName' },
        { header: 'Email', accessor: 'email' },
        { header: 'Số điện thoại', accessor: 'phone', render: (row) => row.phone || '-' },
        {
            header: 'Lớp phụ trách',
            accessor: 'classes',
            render: (row) => row.classes?.length > 0
                ? row.classes.map((c) => c.name).join(', ')
                : '-',
        },
        {
            header: 'Ngày tạo',
            accessor: 'createdAt',
            render: (row) => new Date(row.createdAt).toLocaleDateString('vi-VN'),
        },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900">Quản lý Giáo viên</h1>
                    <p className="text-sm text-gray-600 mt-1">
                        Thêm và quản lý tài khoản Giáo viên trong hệ thống
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <ImportExcelButton
                        onDownloadTemplate={() => hodService.downloadLecturerTemplate()}
                        onImportExcel={(file) => hodService.importLecturerExcel(file)}
                        onSuccess={loadLecturers}
                        label="Import Excel"
                    />
                    <Button onClick={handleCreate}>+ Thêm Giáo viên</Button>
                </div>
            </div>

            {/* Bảng danh sách giáo viên */}
            <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-gray-500">Đang tải...</div>
                ) : (
                    <Table
                        columns={columns}
                        data={lecturers}
                        actions={(row) => (
                            <>
                                <button
                                    onClick={() => handleEdit(row)}
                                    className="text-primary-800 hover:text-primary-900 font-medium"
                                >
                                    Sửa
                                </button>
                                <button
                                    onClick={() => handleResetPassword(row)}
                                    className="text-amber-600 hover:text-amber-700 font-medium"
                                >
                                    Reset MK
                                </button>
                                <button
                                    onClick={() => handleDelete(row)}
                                    className="text-red-600 hover:text-red-700 font-medium"
                                >
                                    Xóa
                                </button>
                            </>
                        )}
                        emptyMessage="Chưa có giáo viên nào"
                    />
                )}
            </div>

            {/* Modal tạo/sửa giáo viên */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingLecturer ? 'Chỉnh sửa Giáo viên' : 'Thêm Giáo viên mới'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
                            {error}
                        </div>
                    )}
                    {successMessage && (
                        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded text-sm whitespace-pre-line">
                            {successMessage}
                        </div>
                    )}
                    <Input
                        label="Họ tên"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        placeholder="Nguyễn Văn A"
                        required
                    />
                    <Input
                        label="Email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="giaovien@example.com"
                        required
                    />
                    <Input
                        label="Số điện thoại"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="0123456789"
                    />
                    <div className="flex justify-end gap-3 pt-4">
                        <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
                            Hủy
                        </Button>
                        <Button type="submit">
                            {editingLecturer ? 'Cập nhật' : 'Tạo tài khoản'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
