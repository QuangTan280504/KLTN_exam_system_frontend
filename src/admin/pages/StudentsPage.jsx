/**
 * Trang quản lý tài khoản Học sinh
 * Giáo viên / HOD / Admin tạo, sửa, xóa, reset mật khẩu học sinh
 */
import { useState, useEffect } from 'react';
import { studentService } from '../services/studentService';
import { classService } from '../services/classService';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import ImportExcelButton from '../components/common/ImportExcelButton';

export default function StudentsPage() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [editingStudent, setEditingStudent] = useState(null);
    const [formData, setFormData] = useState({
        studentCode: '',
        fullName: '',
        className: '',
        dateOfBirth: '',
        username: '',
    });
    const [importText, setImportText] = useState('');
    const [importClass, setImportClass] = useState('');
    const [filterClass, setFilterClass] = useState('');
    const [myClasses, setMyClasses] = useState([]);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    /** Load danh sách lớp được phân công khi mount */
    useEffect(() => {
        loadMyClasses();
    }, []);

    useEffect(() => {
        loadStudents();
    }, [filterClass]);

    const loadMyClasses = async () => {
        try {
            const data = await classService.getMyClasses();
            setMyClasses(data);
        } catch (err) {
            console.error('Lỗi tải danh sách lớp:', err);
        }
    };

    /** Tải danh sách học sinh */
    const loadStudents = async () => {
        try {
            setLoading(true);
            const data = await studentService.getAll(filterClass || undefined);
            setStudents(data);
        } catch (err) {
            console.error('Lỗi tải danh sách học sinh:', err);
            setError('Không thể tải danh sách học sinh');
        } finally {
            setLoading(false);
        }
    };

    /** Danh sách tên lớp (từ API) để dùng cho dropdown & bộ lọc */
    const classNames = myClasses.map((c) => c.name).sort();

    /** Mở modal tạo mới */
    const handleCreate = () => {
        setEditingStudent(null);
        setFormData({ studentCode: '', fullName: '', className: '', dateOfBirth: '', username: '' });
        setError('');
        setSuccessMessage('');
        setIsModalOpen(true);
    };

    /** Mở modal sửa */
    const handleEdit = (student) => {
        setEditingStudent(student);
        setFormData({
            studentCode: student.studentCode,
            fullName: student.fullName,
            className: student.className || '',
            dateOfBirth: student.dateOfBirth ? student.dateOfBirth.split('T')[0] : '',
            username: student.username || '',
        });
        setError('');
        setSuccessMessage('');
        setIsModalOpen(true);
    };

    /** Xóa học sinh */
    const handleDelete = async (student) => {
        if (!confirm(`Bạn có chắc muốn xóa tài khoản "${student.fullName}" (${student.studentCode})?`)) return;
        try {
            await studentService.delete(student.id);
            await loadStudents();
            alert('Xóa học sinh thành công');
        } catch (err) {
            alert('Không thể xóa: ' + (err.response?.data?.message || err.message));
        }
    };

    /** Reset mật khẩu về mặc định */
    const handleResetPassword = async (student) => {
        if (!confirm(`Reset mật khẩu cho "${student.fullName}" về 123456789?`)) return;
        try {
            const result = await studentService.resetPassword(student.id);
            alert(`${result.message}\nMật khẩu mặc định: ${result.defaultPassword}`);
        } catch (err) {
            alert('Không thể reset mật khẩu: ' + (err.response?.data?.message || err.message));
        }
    };

    /** Submit form tạo / sửa */
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');

        try {
            if (editingStudent) {
                // Chỉ gửi các trường được phép cập nhật
                await studentService.update(editingStudent.id, {
                    fullName: formData.fullName,
                    className: formData.className || undefined,
                    dateOfBirth: formData.dateOfBirth || undefined,
                });
                setIsModalOpen(false);
                await loadStudents();
                alert('Cập nhật học sinh thành công');
            } else {
                const payload = {
                    studentCode: formData.studentCode,
                    fullName: formData.fullName,
                    className: formData.className || undefined,
                    dateOfBirth: formData.dateOfBirth || undefined,
                    username: formData.username || undefined,
                };
                const result = await studentService.create(payload);
                setSuccessMessage(
                    `Tạo thành công!\n\nMã HS: ${result.student.studentCode}\nTên đăng nhập: ${result.student.username}\nMật khẩu mặc định: ${result.defaultPassword}\n\nVui lòng thông báo cho học sinh.`
                );
                await loadStudents();
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Có lỗi xảy ra');
        }
    };

    /** Mở modal import hàng loạt */
    const handleOpenImport = () => {
        setImportText('');
        setImportClass('');
        setError('');
        setSuccessMessage('');
        setIsImportModalOpen(true);
    };

    /** Import nhiều học sinh từ text (mỗi dòng: mã HS, họ tên, lớp) */
    const handleImport = async () => {
        setError('');
        setSuccessMessage('');

        const lines = importText.trim().split('\n').filter((l) => l.trim());
        if (lines.length === 0) {
            setError('Vui lòng nhập dữ liệu');
            return;
        }

        const dtos = [];
        for (let i = 0; i < lines.length; i++) {
            const parts = lines[i].split(',').map((p) => p.trim());
            if (parts.length < 2) {
                setError(`Dòng ${i + 1} không đúng định dạng (cần ít nhất: mã HS, họ tên)`);
                return;
            }
            dtos.push({
                studentCode: parts[0],
                fullName: parts[1],
                className: parts[2] || importClass || undefined,
            });
        }

        try {
            const result = await studentService.createMany(dtos);
            setSuccessMessage(
                `${result.message}\nMật khẩu mặc định: ${result.defaultPassword}` +
                (result.errors.length > 0
                    ? `\n\nLỗi:\n${result.errors.map((e) => `- ${e.studentCode}: ${e.error}`).join('\n')}`
                    : '')
            );
            await loadStudents();
        } catch (err) {
            setError(err.response?.data?.message || 'Import thất bại');
        }
    };

    /** Cột hiển thị trong bảng */
    const columns = [
        { header: 'Mã HS', accessor: 'studentCode' },
        { header: 'Họ tên', accessor: 'fullName' },
        { header: 'Lớp', accessor: 'className', render: (row) => row.className || '-' },
        {
            header: 'Tên đăng nhập',
            accessor: 'username',
            render: (row) => row.username || <span className="text-gray-400 italic">chưa có</span>,
        },
        {
            header: 'Ngày sinh',
            accessor: 'dateOfBirth',
            render: (row) =>
                row.dateOfBirth
                    ? new Date(row.dateOfBirth).toLocaleDateString('vi-VN')
                    : '-',
        },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900">Quản lý Học sinh</h1>
                    <p className="text-sm text-gray-600 mt-1">
                        Tạo và quản lý tài khoản học sinh – mật khẩu mặc định: 123456789
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <ImportExcelButton
                        onDownloadTemplate={() => studentService.downloadTemplate()}
                        onImportExcel={(file) => studentService.importExcel(file)}
                        onSuccess={loadStudents}
                        label="Import Excel"
                    />
                    <Button variant="outline" onClick={handleOpenImport}>
                        📥 Import Text
                    </Button>
                    <Button onClick={handleCreate}>+ Thêm học sinh</Button>
                </div>
            </div>

            {/* Bộ lọc theo lớp */}
            {classNames.length > 0 && (
                <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Lọc theo lớp:</span>
                    <select
                        value={filterClass}
                        onChange={(e) => setFilterClass(e.target.value)}
                        className="border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500"
                    >
                        <option value="">Tất cả</option>
                        {classNames.map((cls) => (
                            <option key={cls} value={cls}>
                                {cls}
                            </option>
                        ))}
                    </select>
                    <span className="text-sm text-gray-500">({students.length} học sinh)</span>
                </div>
            )}

            {/* Bảng */}
            <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-gray-500">Đang tải...</div>
                ) : (
                    <Table
                        columns={columns}
                        data={students}
                        emptyMessage="Chưa có học sinh nào"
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
                    />
                )}
            </div>

            {/* Modal tạo / sửa */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSuccessMessage('');
                }}
                title={editingStudent ? 'Sửa thông tin học sinh' : 'Tạo tài khoản học sinh'}
            >
                {successMessage ? (
                    <div className="space-y-4">
                        <div className="bg-green-50 border border-green-200 rounded-md p-4">
                            <div className="flex items-start">
                                <svg className="h-5 w-5 text-green-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <div className="ml-3 flex-1">
                                    <h3 className="text-sm font-medium text-green-800">Tạo tài khoản thành công!</h3>
                                    <div className="mt-2 text-sm text-green-700 whitespace-pre-line">
                                        {successMessage}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <Button onClick={() => { setIsModalOpen(false); setSuccessMessage(''); }}>
                                Đóng
                            </Button>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Input
                            label="Mã học sinh"
                            value={formData.studentCode}
                            onChange={(e) => setFormData({ ...formData, studentCode: e.target.value })}
                            placeholder="Ví dụ: HS001"
                            required
                            disabled={!!editingStudent}
                        />
                        <Input
                            label="Họ và tên"
                            value={formData.fullName}
                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                            placeholder="Ví dụ: Nguyễn Văn A"
                            required
                        />
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Lớp</label>
                            <select
                                value={formData.className}
                                onChange={(e) => setFormData({ ...formData, className: e.target.value })}
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500"
                            >
                                <option value="">-- Chọn lớp --</option>
                                {classNames.map((cls) => (
                                    <option key={cls} value={cls}>{cls}</option>
                                ))}
                            </select>
                            {classNames.length === 0 && (
                                <p className="text-xs text-gray-400 mt-1">Chưa được phân công lớp nào. Liên hệ Tổ trưởng BM.</p>
                            )}
                        </div>
                        <Input
                            label="Ngày sinh (tùy chọn)"
                            type="date"
                            value={formData.dateOfBirth}
                            onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                        />
                        {!editingStudent && (
                            <Input
                                label="Tên đăng nhập (mặc định = mã HS)"
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                placeholder="Để trống sẽ dùng mã HS"
                            />
                        )}

                        {!editingStudent && (
                            <div className="bg-amber-50 border border-amber-200 rounded-md p-3">
                                <p className="text-sm text-amber-800">
                                    ⚠️ Mật khẩu mặc định: <strong>123456789</strong>
                                    <br />
                                    Học sinh sẽ phải đổi mật khẩu sau lần đăng nhập đầu tiên.
                                </p>
                            </div>
                        )}

                        {error && (
                            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
                                {error}
                            </div>
                        )}

                        <div className="flex justify-end gap-3 pt-4">
                            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                                Hủy
                            </Button>
                            <Button type="submit">
                                {editingStudent ? 'Cập nhật' : 'Tạo tài khoản'}
                            </Button>
                        </div>
                    </form>
                )}
            </Modal>

            {/* Modal import hàng loạt */}
            <Modal
                isOpen={isImportModalOpen}
                onClose={() => {
                    setIsImportModalOpen(false);
                    setSuccessMessage('');
                }}
                title="Import học sinh hàng loạt"
                size="lg"
            >
                {successMessage ? (
                    <div className="space-y-4">
                        <div className="bg-green-50 border border-green-200 rounded-md p-4">
                            <div className="flex items-start">
                                <svg className="h-5 w-5 text-green-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <div className="ml-3 flex-1">
                                    <h3 className="text-sm font-medium text-green-800">Import thành công!</h3>
                                    <div className="mt-2 text-sm text-green-700 whitespace-pre-line">
                                        {successMessage}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <Button onClick={() => { setIsImportModalOpen(false); setSuccessMessage(''); }}>
                                Đóng
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                            <p className="text-sm text-blue-800">
                                📝 Mỗi dòng một học sinh, phân cách bằng dấu phẩy:
                                <br />
                                <code className="bg-blue-100 px-1 rounded">Mã HS, Họ tên</code>
                            </p>
                            <p className="text-xs text-blue-600 mt-1">
                                Ví dụ:<br />
                                HS001, Nguyễn Văn A<br />
                                HS002, Trần Thị B
                            </p>
                        </div>

                        {/* Dropdown chọn lớp mặc định cho tất cả HS trong đợt import */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Lớp áp dụng cho tất cả</label>
                            <select
                                value={importClass}
                                onChange={(e) => setImportClass(e.target.value)}
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500"
                            >
                                <option value="">-- Chọn lớp --</option>
                                {classNames.map((cls) => (
                                    <option key={cls} value={cls}>{cls}</option>
                                ))}
                            </select>
                        </div>

                        <textarea
                            rows={10}
                            value={importText}
                            onChange={(e) => setImportText(e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 font-mono"
                            placeholder="HS001, Nguyễn Văn A, 10A1&#10;HS002, Trần Thị B, 10A2"
                        />

                        {error && (
                            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
                                {error}
                            </div>
                        )}

                        <div className="flex justify-end gap-3 pt-2">
                            <Button type="button" variant="outline" onClick={() => setIsImportModalOpen(false)}>
                                Hủy
                            </Button>
                            <Button onClick={handleImport}>Import</Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
