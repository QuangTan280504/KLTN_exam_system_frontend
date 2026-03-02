import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examSessionService } from '../services/examService';
import Table from '../components/common/Table';
import Button from '../../components/common/Button';
import StudentExamDetailModal from '../components/modals/StudentExamDetailModal';
import TransferStudentModal from '../components/modals/TransferStudentModal';

export default function ExamSessionDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [session, setSession] = useState(null);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [sessionData, studentsData] = await Promise.all([
                examSessionService.getOne(id),
                examSessionService.getStudents(id)
            ]);
            setSession(sessionData);
            setStudents(studentsData);
        } catch (err) {
            console.error('Error loading session details:', err);
            setError('Không thể tải thông tin ca thi');
        } finally {
            setLoading(false);
        }
    };

    // [CƠ CHẾ CŨ] Export access codes — không còn dùng
    // const handleExport = async () => { ... };

    // Helper function to format datetime with timezone handling
    // Helper function to format datetime with timezone handling
    const formatDateTime = (dateString) => {
        if (!dateString) return '-';

        // Backend returns ISO string (UTC).
        // We parse it normally and let Intl convert to local time.
        const date = new Date(dateString);

        return new Intl.DateTimeFormat('vi-VN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).format(date);
    };

    const getStatusBadge = (status) => {
        const styles = {
            NOT_ASSIGNED: 'bg-yellow-100 text-yellow-800',
            REGISTERED: 'bg-gray-100 text-gray-800',
            IN_PROGRESS: 'bg-blue-100 text-blue-800',
            COMPLETED: 'bg-green-100 text-green-800',
            ABSENT: 'bg-red-100 text-red-800',
        };
        const labels = {
            NOT_ASSIGNED: 'Chưa gán (Preview)',
            REGISTERED: 'Đã đăng ký',
            IN_PROGRESS: 'Đang thi',
            COMPLETED: 'Hoàn thành',
            ABSENT: 'Vắng thi',
        };
        return (
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${styles[status] || 'bg-gray-100'}`}>
                {labels[status] || status}
            </span>
        );
    };

    const [selectedStudentExamId, setSelectedStudentExamId] = useState(null);
    const [transferRow, setTransferRow] = useState(null);

    const handleViewDetail = (studentExamId) => {
        setSelectedStudentExamId(studentExamId);
    };

    const handleCloseModal = () => {
        setSelectedStudentExamId(null);
    };

    const columns = [
        {
            header: 'Mã SV',
            accessor: 'student.studentCode',
            render: (row) => row.student?.studentCode
        },
        {
            header: 'Họ và tên',
            accessor: 'student.fullName',
            render: (row) => row.student?.fullName
        },
        {
            header: 'Lớp',
            accessor: 'student.className',
            render: (row) => row.student?.className || '-'
        },
        // [CƠ CHẾ CŨ] Cột mã truy cập đã bỏ
        // {
        //     header: 'Mã truy cập',
        //     accessor: 'accessCode',
        //     render: (row) => <span className="font-mono font-bold text-primary-700">{row.accessCode}</span>
        // },
        {
            header: 'Điểm số',
            accessor: 'score',
            render: (row) => {
                if (row.score !== null) return row.score;
                return session?.status === 'FINISHED' ? '0' : '-';
            }
        },
        {
            header: 'Trạng thái',
            accessor: 'status',
            render: (row) => {
                if (row.status === 'ABSENT') {
                    return getStatusBadge('ABSENT');
                }
                if (session?.status === 'FINISHED' && (row.status === 'REGISTERED' || row.status === 'IN_PROGRESS')) {
                    return (
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                            Vắng thi
                        </span>
                    );
                }
                return getStatusBadge(row.status);
            }
        },
        {
            header: 'Hành động',
            render: (row) => {
                // HS vắng thi: status ABSENT, hoặc REGISTERED/IN_PROGRESS khi session FINISHED
                const isAbsent = row.status === 'ABSENT'
                    || (session?.status === 'FINISHED' && (row.status === 'REGISTERED' || row.status === 'IN_PROGRESS'));

                return (
                    <div className="flex gap-2">
                        {row.id && row.status === 'SUBMITTED' && (
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleViewDetail(row.id)}
                            >
                                Xem chi tiết
                            </Button>
                        )}
                        {row.id && isAbsent && (
                            <Button
                                size="sm"
                                variant="outline"
                                className="text-orange-600 border-orange-300 hover:bg-orange-50"
                                onClick={() => setTransferRow(row)}
                            >
                                🔄 Chuyển ca thi
                            </Button>
                        )}
                    </div>
                );
            }
        }
    ];

    if (loading) return <div className="p-8 text-center text-gray-500">Đang tải thông tin ca thi...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;
    if (!session) return <div className="p-8 text-center text-gray-500">Không tìm thấy ca thi</div>;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <button
                        onClick={() => navigate('/admin/exam-sessions')}
                        className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 mb-2"
                    >
                        ← Quay lại danh sách
                    </button>
                    <h1 className="text-2xl font-semibold text-gray-900">{session.name}</h1>
                </div>
                <div className="flex gap-2">
                    {/* [CƠ CHẾ CŨ] Nút xuất Access Key đã bỏ */}
                    <Button onClick={loadData} variant="outline" size="sm">
                        Làm mới
                    </Button>
                </div>
            </div>

            {/* Session Info Card */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div>
                        <p className="text-sm text-gray-500">Ma trận đề</p>
                        <p className="font-medium">
                            {session.matrix?.name ? `${session.matrix.name} [${session.matrix.subject?.name || 'N/A'}]` : 'Chưa chọn'}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Thời gian bắt đầu</p>
                        <p className="font-medium">{formatDateTime(session.startTime)}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Thời gian kết thúc</p>
                        <p className="font-medium">{formatDateTime(session.endTime)}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Số lượng sinh viên</p>
                        <p className="font-medium text-lg text-primary-600">{students.length}</p>
                    </div>
                </div>
                {/* Thông tin bổ sung: Lớp & Hiển thị điểm */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-4 pt-4 border-t border-gray-100">
                    <div>
                        <p className="text-sm text-gray-500">Lớp</p>
                        <p className="font-medium">{session.className || <span className="text-gray-400 italic">Chưa chọn</span>}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Hiển thị điểm</p>
                        <p className="font-medium">
                            {session.showScore
                                ? <span className="text-green-600">Cho xem điểm</span>
                                : <span className="text-gray-500">Không cho xem</span>
                            }
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Trạng thái</p>
                        <p className="font-medium">
                            {session.status === 'DRAFT' && <span className="text-yellow-600">Nháp</span>}
                            {session.status === 'ACTIVE' && <span className="text-green-600">Đang diễn ra</span>}
                            {session.status === 'FINISHED' && <span className="text-gray-600">Đã kết thúc</span>}
                        </p>
                    </div>
                </div>
            </div>

            {/* Student List */}
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <h2 className="text-lg font-medium text-gray-900">Danh sách sinh viên ({students.length})</h2>
                    {session.status === 'DRAFT' && students.length > 0 && (
                        <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full">
                            Preview — sẽ được gán khi Public
                        </span>
                    )}
                </div>
                <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
                    {students.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            {session.className
                                ? 'Không tìm thấy sinh viên nào thuộc lớp ' + session.className
                                : 'Chưa chọn lớp cho ca thi này.'}
                        </div>
                    ) : (
                        <Table
                            columns={columns}
                            data={students}
                        />
                    )}
                </div>
            </div>

            <StudentExamDetailModal
                isOpen={!!selectedStudentExamId}
                onClose={handleCloseModal}
                studentExamId={selectedStudentExamId}
                sessionCreatedById={session?.createdById || session?.createdBy?.id}
            />

            <TransferStudentModal
                isOpen={!!transferRow}
                onClose={() => setTransferRow(null)}
                sessionId={id}
                studentExamRow={transferRow}
                onTransferred={loadData}
            />
        </div>
    );
}
