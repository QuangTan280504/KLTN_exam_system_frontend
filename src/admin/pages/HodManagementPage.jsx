/**
 * Trang quản lý Tổ trưởng bộ môn (HOD) dành cho Admin
 * Chức năng: Xem danh sách, thêm, sửa, xóa, reset mật khẩu
 */
import { useState, useEffect } from 'react';
import { hodManagementService } from '../services/hodManagementService';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

export default function HodManagementPage() {
    const [hods, setHods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingHod, setEditingHod] = useState(null);
    const [formData, setFormData] = useState({ fullName: '', email: '', phone: '' });
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        loadHods();
    }, []);

    /** Tải danh sách Tổ trưởng bộ môn */
    const loadHods = async () => {
        try {
            setLoading(true);
            const data = await hodManagementService.getAll();
            setHods(data);
        } catch (error) {
            console.error('Lỗi tải danh sách HOD:', error);
            setError('Không thể tải danh sách Tổ trưởng bộ môn');
        } finally {
            setLoading(false);
        }
    };

    /** Mở modal tạo mới */
    const handleCreate = () => {
        setEditingHod(null);
        setFormData({ fullName: '', email: '', phone: '' });
        setError('');
        setSuccessMessage('');
        setIsModalOpen(true);
    };

    /** Mở modal chỉnh sửa */
    const handleEdit = (hod) => {
        setEditingHod(hod);
        setFormData({
            fullName: hod.fullName,
            email: hod.email,
            phone: hod.phone || '',
        });
        setError('');
        setSuccessMessage('');
        setIsModalOpen(true);
    };

    /** Xóa tài khoản HOD */
    const handleDelete = async (hod) => {
        if (!confirm(`Bạn có chắc muốn xóa tài khoản Tổ trưởng BM "${hod.fullName}"?`)) return;
        try {
            await hodManagementService.delete(hod.id);
            await loadHods();
            alert('Xóa tài khoản thành công');
        } catch (error) {
            alert('Không thể xóa: ' + (error.response?.data?.message || error.message));
        }
    };

    /** Reset mật khẩu HOD */
    const handleResetPassword = async (hod) => {
        if (!confirm(`Reset mật khẩu cho "${hod.fullName}" về 123456789?`)) return;
        try {
            const result = await hodManagementService.resetPassword(hod.id);
            alert(`${result.message}\nMật khẩu mặc định: ${result.defaultPassword}`);
        } catch (error) {
            alert('Không thể reset: ' + (error.response?.data?.message || error.message));
        }
    };

    /** Submit form tạo/sửa */
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');

        try {
            if (editingHod) {
                await hodManagementService.update(editingHod.id, formData);
                setIsModalOpen(false);
                await loadHods();
                alert('Cập nhật thành công');
            } else {
                const result = await hodManagementService.create(formData);
                setSuccessMessage(
                    `Tạo thành công!\nMật khẩu mặc định: ${result.defaultPassword}\n\nEmail: ${formData.email}\nPassword: ${result.defaultPassword}\n\nVui lòng thông báo cho Tổ trưởng bộ môn.`,
                );
                await loadHods();
                // Không đóng modal để hiển thị mật khẩu
            }
        } catch (error) {
            setError(error.response?.data?.message || 'Có lỗi xảy ra');
        }
    };

    /** Cấu hình cột cho bảng */
    const columns = [
        { header: 'Họ tên', accessor: 'fullName' },
        { header: 'Email', accessor: 'email' },
        {
            header: 'Số điện thoại',
            accessor: 'phone',
            render: (row) => row.phone || '-',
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
                    <h1 className="text-2xl font-semibold text-gray-900">
                        Quản lý Tổ trưởng bộ môn
                    </h1>
                    <p className="text-sm text-gray-600 mt-1">
                        Tạo và quản lý tài khoản Người quản lý (Tổ trưởng bộ môn) trong hệ thống
                    </p>
                </div>
                <Button onClick={handleCreate}>+ Thêm Tổ trưởng BM</Button>
            </div>

            {/* Bảng danh sách */}
            <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-gray-500">Đang tải...</div>
                ) : (
                    <Table
                        columns={columns}
                        data={hods}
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
                        emptyMessage="Chưa có Tổ trưởng bộ môn nào"
                    />
                )}
            </div>

            {/* Modal tạo/sửa */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingHod ? 'Chỉnh sửa Tổ trưởng BM' : 'Thêm Tổ trưởng BM mới'}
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
                        placeholder="totruong@example.com"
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
                            {editingHod ? 'Cập nhật' : 'Tạo tài khoản'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
