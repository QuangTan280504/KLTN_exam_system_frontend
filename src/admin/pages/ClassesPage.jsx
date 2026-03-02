/**
 * Trang quản lý lớp học dành cho Tổ trưởng bộ môn (HOD)
 * Chức năng: Xem danh sách, thêm, sửa, xóa lớp học
 * Gán giáo viên phụ trách lớp
 */
import { useState, useEffect } from 'react';
import { classService } from '../services/classService';
import { hodService } from '../services/hodService';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import ImportExcelButton from '../components/common/ImportExcelButton';

export default function ClassesPage() {
    const [classes, setClasses] = useState([]);
    const [lecturers, setLecturers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [editingClass, setEditingClass] = useState(null);
    const [assigningClass, setAssigningClass] = useState(null);
    const [formData, setFormData] = useState({ name: '', grade: '', description: '' });
    const [selectedLecturerIds, setSelectedLecturerIds] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        loadClasses();
        loadLecturers();
    }, []);

    /** Tải danh sách lớp học */
    const loadClasses = async () => {
        try {
            setLoading(true);
            const data = await classService.getAll();
            setClasses(data);
        } catch (error) {
            console.error('Lỗi tải danh sách lớp:', error);
            setError('Không thể tải danh sách lớp học');
        } finally {
            setLoading(false);
        }
    };

    /** Tải danh sách giáo viên (để gán vào lớp) */
    const loadLecturers = async () => {
        try {
            const data = await hodService.getLecturers();
            setLecturers(data);
        } catch (error) {
            console.error('Lỗi tải danh sách giáo viên:', error);
        }
    };

    /** Mở modal tạo lớp mới */
    const handleCreate = () => {
        setEditingClass(null);
        setFormData({ name: '', grade: '', description: '' });
        setError('');
        setIsModalOpen(true);
    };

    /** Mở modal chỉnh sửa lớp */
    const handleEdit = (cls) => {
        setEditingClass(cls);
        setFormData({
            name: cls.name,
            grade: cls.grade || '',
            description: cls.description || '',
        });
        setError('');
        setIsModalOpen(true);
    };

    /** Xóa lớp học */
    const handleDelete = async (cls) => {
        if (!confirm(`Bạn có chắc muốn xóa lớp "${cls.name}"?`)) return;
        try {
            await classService.delete(cls.id);
            await loadClasses();
            alert('Xóa lớp học thành công');
        } catch (error) {
            alert('Không thể xóa lớp: ' + (error.response?.data?.message || error.message));
        }
    };

    /** Mở modal gán giáo viên */
    const handleAssignLecturers = (cls) => {
        setAssigningClass(cls);
        // Đặt giáo viên đã gán sẵn
        const assignedIds = (cls.lecturers || []).map((l) => l.id);
        setSelectedLecturerIds(assignedIds);
        setError('');
        setIsAssignModalOpen(true);
    };

    /** Gỡ giáo viên khỏi lớp */
    const handleRemoveLecturer = async (cls, lecturerId) => {
        const lecturer = cls.lecturers?.find(l => l.id === lecturerId);
        const lecturerName = lecturer?.fullName || 'giáo viên này';
        if (!confirm(`Gỡ ${lecturerName} khỏi lớp "${cls.name}"?`)) return;
        try {
            await classService.removeLecturer(cls.id, lecturerId);
            await loadClasses();
            alert('Gỡ giáo viên thành công');
        } catch (error) {
            alert('Lỗi: ' + (error.response?.data?.message || error.message));
        }
    };

    /** Submit form tạo/sửa lớp */
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (editingClass) {
                await classService.update(editingClass.id, formData);
                alert('Cập nhật lớp học thành công');
            } else {
                await classService.create(formData);
                alert('Tạo lớp học thành công');
            }
            setIsModalOpen(false);
            await loadClasses();
        } catch (error) {
            setError(error.response?.data?.message || 'Có lỗi xảy ra');
        }
    };

    /** Submit gán giáo viên */
    const handleAssignSubmit = async () => {
        try {
            await classService.assignLecturers(assigningClass.id, selectedLecturerIds);
            setIsAssignModalOpen(false);
            await loadClasses();
            alert('Gán giáo viên thành công');
        } catch (error) {
            setError(error.response?.data?.message || 'Có lỗi xảy ra');
        }
    };

    /** Toggle chọn/bỏ giáo viên */
    const toggleLecturer = (lecturerId) => {
        setSelectedLecturerIds((prev) =>
            prev.includes(lecturerId)
                ? prev.filter((id) => id !== lecturerId)
                : [...prev, lecturerId],
        );
    };

    /** Cấu hình cột cho bảng */
    const columns = [
        { header: 'Tên lớp', accessor: 'name' },
        { header: 'Khối', accessor: 'grade', render: (row) => row.grade || '-' },
        { header: 'Mô tả', accessor: 'description', render: (row) => row.description || '-' },
        {
            header: 'Giáo viên phụ trách',
            accessor: 'lecturers',
            render: (row) => {
                const lecturerList = row.lecturers || [];
                if (lecturerList.length === 0) {
                    return <span className="text-gray-400 italic">Chưa gán</span>;
                }
                return (
                    <div className="flex flex-wrap gap-1">
                        {lecturerList.map((l) => (
                            <span
                                key={l.id}
                                className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary-50 text-primary-800 text-xs rounded"
                            >
                                {l.fullName}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleRemoveLecturer(row, l.id);
                                    }}
                                    className="text-red-400 hover:text-red-600 ml-1"
                                    title="Gỡ giáo viên"
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                );
            },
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
                    <h1 className="text-2xl font-semibold text-gray-900">Quản lý Lớp học</h1>
                    <p className="text-sm text-gray-600 mt-1">
                        Tạo và quản lý lớp học, gán giáo viên phụ trách
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <ImportExcelButton
                        onDownloadTemplate={() => classService.downloadTemplate()}
                        onImportExcel={(file) => classService.importExcel(file)}
                        onSuccess={loadClasses}
                        label="Import Excel"
                    />
                    <Button onClick={handleCreate}>+ Thêm lớp học</Button>
                </div>
            </div>

            {/* Bảng danh sách lớp */}
            <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-gray-500">Đang tải...</div>
                ) : (
                    <Table
                        columns={columns}
                        data={classes}
                        actions={(row) => (
                            <>
                                <button
                                    onClick={() => handleAssignLecturers(row)}
                                    className="text-blue-600 hover:text-blue-700 font-medium"
                                >
                                    Gán GV
                                </button>
                                <button
                                    onClick={() => handleEdit(row)}
                                    className="text-primary-800 hover:text-primary-900 font-medium"
                                >
                                    Sửa
                                </button>
                                <button
                                    onClick={() => handleDelete(row)}
                                    className="text-red-600 hover:text-red-700 font-medium"
                                >
                                    Xóa
                                </button>
                            </>
                        )}
                        emptyMessage="Chưa có lớp học nào"
                    />
                )}
            </div>

            {/* Modal tạo/sửa lớp */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingClass ? 'Chỉnh sửa lớp học' : 'Thêm lớp học mới'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
                            {error}
                        </div>
                    )}
                    <Input
                        label="Tên lớp"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="VD: 10A1"
                        required
                    />
                    <Input
                        label="Khối"
                        value={formData.grade}
                        onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                        placeholder="VD: 10, 11, 12"
                    />
                    <div className="w-full">
                        <label className="block text-sm font-medium text-gray-800 mb-1.5">
                            Mô tả
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) =>
                                setFormData({ ...formData, description: e.target.value })
                            }
                            placeholder="Mô tả lớp học (tuỳ chọn)"
                            rows={3}
                            className="w-full px-4 py-2.5 text-base border border-gray-400 rounded-md bg-white transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-primary-800 focus:border-primary-800"
                        />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
                            Hủy
                        </Button>
                        <Button type="submit">
                            {editingClass ? 'Cập nhật' : 'Tạo lớp'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Modal gán giáo viên */}
            <Modal
                isOpen={isAssignModalOpen}
                onClose={() => setIsAssignModalOpen(false)}
                title={`Gán giáo viên - ${assigningClass?.name || ''}`}
            >
                <div className="space-y-4">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
                            {error}
                        </div>
                    )}

                    {lecturers.length === 0 ? (
                        <p className="text-gray-500 text-center py-4">
                            Chưa có giáo viên nào trong hệ thống.
                            <br />
                            Vui lòng thêm giáo viên trước.
                        </p>
                    ) : (
                        <div className="space-y-2 max-h-80 overflow-y-auto">
                            {lecturers.map((lecturer) => (
                                <label
                                    key={lecturer.id}
                                    className={`flex items-center gap-3 p-3 rounded border cursor-pointer transition-colors ${
                                        selectedLecturerIds.includes(lecturer.id)
                                            ? 'bg-primary-50 border-primary-300'
                                            : 'bg-white border-gray-200 hover:bg-gray-50'
                                    }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedLecturerIds.includes(lecturer.id)}
                                        onChange={() => toggleLecturer(lecturer.id)}
                                        className="rounded border-gray-400 text-primary-800 focus:ring-primary-800"
                                    />
                                    <div>
                                        <p className="font-medium text-gray-900">
                                            {lecturer.fullName}
                                        </p>
                                        <p className="text-sm text-gray-500">{lecturer.email}</p>
                                    </div>
                                </label>
                            ))}
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button
                            variant="secondary"
                            onClick={() => setIsAssignModalOpen(false)}
                        >
                            Hủy
                        </Button>
                        <Button onClick={handleAssignSubmit} disabled={lecturers.length === 0}>
                            Xác nhận gán
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
