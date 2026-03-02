import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { examSessionService, examMatrixService } from '../services/examService';
import { classService } from '../services/classService';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

export default function ExamSessionsPage() {
    const navigate = useNavigate();
    const [sessions, setSessions] = useState([]);
    const [matrices, setMatrices] = useState([]);
    const [myClasses, setMyClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSession, setEditingSession] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        matrixId: '',
        startTime: '',
        endTime: '',
        durationMinutes: 0,
        status: 'DRAFT',
        className: '',
        showScore: false,
    });
    const [error, setError] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    // Tự động tính thời gian kết thúc dựa trên Ma trận và Thời gian bắt đầu
    useEffect(() => {
        if (formData.matrixId && formData.startTime) {
            const matrix = matrices.find(m => m.id === formData.matrixId);
            if (matrix && matrix.duration) {
                const start = new Date(formData.startTime);
                // duration is in minutes, convert to ms
                const end = new Date(start.getTime() + matrix.duration * 60000);

                // Format to YYYY-MM-DDTHH:mm for datetime-local input
                // Note: handling timezone offset to keep local time
                const tzOffset = end.getTimezoneOffset() * 60000; // offset in ms
                const localISOTime = new Date(end.getTime() - tzOffset).toISOString().slice(0, 16);

                setFormData(prev => {
                    // Only update if different to avoid infinite loop
                    if (prev.endTime !== localISOTime || prev.durationMinutes !== matrix.duration) {
                        return {
                            ...prev,
                            endTime: localISOTime,
                            durationMinutes: matrix.duration
                        };
                    }
                    return prev;
                });
            }
        }
    }, [formData.matrixId, formData.startTime, matrices]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [sessionsData, matricesData, classesData] = await Promise.all([
                examSessionService.getAll(),
                examMatrixService.getAll(),
                classService.getMyClasses().catch(() => []),
            ]);
            setSessions(sessionsData);
            setMatrices(matricesData);
            setMyClasses(classesData);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setEditingSession(null);
        setFormData({
            name: '',
            matrixId: '',
            startTime: '',
            endTime: '',
            durationMinutes: 0,
            status: 'DRAFT',
            className: '',
            showScore: false,
        });
        setIsModalOpen(true);
    };

    // Helper to convert UTC date string to Local ISO String for datetime-local input
    const toLocalISOString = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const tzOffset = date.getTimezoneOffset() * 60000;
        return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
    };

    const handleEdit = (session) => {
        setEditingSession(session);
        setFormData({
            name: session.name,
            matrixId: session.matrixId,
            startTime: toLocalISOString(session.startTime),
            endTime: toLocalISOString(session.endTime),
            durationMinutes: session.durationMinutes,
            status: session.status,
            className: session.className || '',
            showScore: session.showScore || false,
        });
        setIsModalOpen(true);
    }; 

    const handleDelete = async (session) => {
        if (!confirm(`Bạn có chắc muốn xóa ca thi "${session.name}"?`)) return;

        try {
            await examSessionService.delete(session.id);
            await loadData();
        } catch (error) {
            alert('Không thể xóa: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const payload = {
                ...formData,
                startTime: new Date(formData.startTime).toISOString(),
                endTime: new Date(formData.endTime).toISOString()
            };

            if (editingSession) {
                await examSessionService.update(editingSession.id, payload);
            } else {
                await examSessionService.create(payload);
            }

            setIsModalOpen(false);
            await loadData();
        } catch (error) {
            setError(error.response?.data?.message || 'Có lỗi xảy ra');
        }
    };

    // [CƠ CHẾ CŨ] Import SV từ Excel — thay bằng auto-assign theo lớp
    // const handleImportStudents = (session) => { ... };
    // const handleFileChange = (e) => { ... };
    // const handleUpload = async () => { ... };

    const getStatusBadge = (status) => {
        const styles = {
            DRAFT: 'bg-gray-100 text-gray-800',
            ACTIVE: 'bg-success-100 text-success-800',
            FINISHED: 'bg-blue-100 text-blue-800',
            CANCELLED: 'bg-red-100 text-red-800'
        };
        const labels = {
            DRAFT: 'Nháp',
            ACTIVE: 'Đang mở',
            FINISHED: 'Đã kết thúc',
            CANCELLED: 'Đã hủy'
        };
        return (
            <span className={`px-2 py-1 text-xs font-medium rounded ${styles[status] || styles.DRAFT}`}>
                {labels[status] || status}
            </span>
        );
    };

    const handlePublish = async (session) => {
        if (!session.className) {
            alert('Ca thi chưa chọn lớp! Vui lòng sửa ca thi và chọn lớp trước khi public.');
            return;
        }
        if (!confirm(`Bạn có chắc muốn public ca thi "${session.name}"?\nHS lớp "${session.className}" sẽ tự động được gán vào ca thi.`)) return;

        try {
            await examSessionService.update(session.id, { status: 'ACTIVE' });
            await loadData();
            alert('Public ca thi thành công! Học sinh lớp ' + session.className + ' đã được gán vào ca thi.');
        } catch (error) {
            alert('Không thể public: ' + (error.response?.data?.message || error.message));
        }
    };

    const columns = [
        { header: 'Tên ca thi', accessor: 'name' },
        {
            header: 'Ma trận',
            render: (row) => {
                const matrix = matrices.find(m => m.id === row.matrixId);
                if (!matrix) return '-';
                return `${matrix.name} [${matrix.subject?.name || 'N/A'}]`;
            }
        },
        {
            header: 'Lớp',
            render: (row) => row.className || '-'
        },
        {
            header: 'Thời gian',
            render: (row) => {
                if (!row.startTime) return '-';
                return new Date(row.startTime).toLocaleString('vi-VN');
            }
        },
        {
            header: 'Trạng thái',
            render: (row) => getStatusBadge(row.status)
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900">Quản lý ca thi</h1>
                    <p className="text-sm text-gray-600 mt-1">
                        Tạo ca thi và quản lý danh sách thí sinh
                    </p>
                </div>
                <Button onClick={handleCreate}>
                    + Tạo ca thi
                </Button>
            </div>

            <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-gray-500">Đang tải...</div>
                ) : (
                    <Table
                        columns={columns}
                        data={sessions}
                        actions={(row) => (
                            <>
                                <button
                                    onClick={() => navigate(`/admin/exam-sessions/${row.id}`)}
                                    className="text-primary-600 hover:text-primary-800 font-medium mr-3"
                                    title="Xem chi tiết"
                                >
                                    Chi tiết
                                </button>
                                {row.status === 'DRAFT' && (
                                    <>
                                        <button
                                            onClick={() => handlePublish(row)}
                                            className="text-success-600 hover:text-success-800 font-medium mr-3"
                                            title="Public bài thi cho học sinh"
                                        >
                                            Public
                                        </button>
                                        {/* [CƠ CHẾ CŨ] Nút Import SV đã bỏ — auto-assign theo lớp */}
                                        <button
                                            onClick={() => handleEdit(row)}
                                            className="text-blue-600 hover:text-blue-800 font-medium mr-3"
                                        >
                                            Sửa
                                        </button>
                                        <button
                                            onClick={() => handleDelete(row)}
                                            className="text-red-600 hover:text-red-800 font-medium"
                                        >
                                            Xóa
                                        </button>
                                    </>
                                )}
                            </>
                        )}
                    />
                )}
            </div>

            {/* Create/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingSession ? 'Cập nhật ca thi' : 'Tạo ca thi mới'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Tên ca thi"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Ví dụ: Kỳ thi Tin học THPT 2024 - Ca 1"
                        required
                    />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Ma trận đề <span className="text-red-600">*</span>
                        </label>
                        <select
                            value={formData.matrixId}
                            onChange={(e) => setFormData({ ...formData, matrixId: e.target.value })}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-800"
                        >
                            <option value="">-- Chọn ma trận --</option>
                            {matrices.map(m => (
                                <option key={m.id} value={m.id}>
                                    {m.name} [{m.subject?.name || 'N/A'}]
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Chọn lớp áp dụng */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Lớp áp dụng <span className="text-red-600">*</span>
                        </label>
                        <select
                            value={formData.className}
                            onChange={(e) => setFormData({ ...formData, className: e.target.value })}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-800"
                        >
                            <option value="">-- Chọn lớp --</option>
                            {myClasses.map(c => (
                                <option key={c.id} value={c.name}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                        <p className="text-xs text-gray-500 mt-1 italic">
                            * Khi public, tất cả HS thuộc lớp này sẽ tự động được gán vào ca thi.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Thời gian bắt đầu"
                            type="datetime-local"
                            value={formData.startTime}
                            onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                            required
                        />
                        <div className="space-y-1">
                            <Input
                                label="Thời gian kết thúc (Tự động)"
                                type="datetime-local"
                                value={formData.endTime}
                                readOnly
                                className="cursor-not-allowed"
                            />
                            <p className="text-xs text-gray-500 italic">
                                * Được tính tự động theo thời lượng của ma trận đề
                            </p>
                        </div>
                    </div>

                    {/* Cho xem điểm hay không */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Chế độ xem điểm
                        </label>
                        <div className="flex gap-6">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="radio"
                                    name="showScore"
                                    checked={!formData.showScore}
                                    onChange={() => setFormData({ ...formData, showScore: false })}
                                    className="w-4 h-4 text-primary-600"
                                />
                                <span className="text-sm text-gray-700">Không cho xem điểm</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="radio"
                                    name="showScore"
                                    checked={formData.showScore}
                                    onChange={() => setFormData({ ...formData, showScore: true })}
                                    className="w-4 h-4 text-primary-600"
                                />
                                <span className="text-sm text-gray-700">Cho xem điểm sau khi nộp</span>
                            </label>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 italic">
                            * HS chỉ thấy điểm sau nộp bài nếu bật chế độ này.
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Trạng thái
                        </label>
                        <div className="px-3 py-2 border border-gray-300 rounded bg-gray-50 text-gray-600">
                            {formData.status === 'DRAFT' ? 'Nháp (DRAFT)' :
                                formData.status === 'ACTIVE' ? 'Đã public (ACTIVE)' : 'Đã kết thúc (FINISHED)'}
                        </div>
                        <p className="text-xs text-gray-500 mt-1 italic">
                            * Ca thi mới tạo mặc định là Nháp. Sử dụng nút "Public" ngoài danh sách để triển khai.
                        </p>
                    </div>

                    {error && (
                        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
                            {error}
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                            Hủy
                        </Button>
                        <Button type="submit">{editingSession ? 'Cập nhật' : 'Tạo mới'}</Button>
                    </div>
                </form>
            </Modal>

            {/* [CƠ CHẾ CŨ] Import Students Modal — đã bỏ, thay bằng auto-assign */}
        </div>
    );
}
