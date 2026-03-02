/**
 * Trang danh sách ca thi của Học sinh
 * Hiển thị các ca thi đã được phân công, cho phép vào thi khi đến giờ
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/common/Layout';
import Button from '../components/common/Button';
import { useExam } from '../context/ExamContext';
import studentAuthService from '../services/studentAuthService';
import examService from '../services/examService';

export default function StudentExamSessionsPage() {
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionLoading, setActionLoading] = useState(null); // studentExamId đang xử lý
    const navigate = useNavigate();
    const { loginStudent, startExam } = useExam();

    // Lấy thông tin HS từ localStorage
    const studentInfo = JSON.parse(localStorage.getItem('studentInfo') || '{}');
    const studentToken = localStorage.getItem('studentToken');

    useEffect(() => {
        // Nếu chưa đăng nhập → về trang login
        if (!studentToken) {
            navigate('/');
            return;
        }
        loadExams();
    }, []);

    /** Tải danh sách ca thi */
    const loadExams = async () => {
        try {
            setLoading(true);
            const data = await studentAuthService.getMyExams();
            setExams(data);
        } catch (err) {
            console.error('Lỗi tải danh sách ca thi:', err);
            if (err.status === 401) {
                // Token hết hạn → đăng nhập lại
                localStorage.removeItem('studentToken');
                localStorage.removeItem('studentInfo');
                navigate('/');
                return;
            }
            setError('Không thể tải danh sách ca thi');
        } finally {
            setLoading(false);
        }
    };

    /** Đăng xuất */
    const handleLogout = () => {
        localStorage.removeItem('studentToken');
        localStorage.removeItem('studentInfo');
        navigate('/');
    };

    /** Kiểm tra trạng thái ca thi để hiển thị nút phù hợp */
    const getExamAction = (exam) => {
        const now = new Date();
        const startTime = new Date(exam.startTime);
        const endTime = new Date(exam.endTime);
        const earliestLogin = new Date(startTime.getTime() - 20 * 60 * 1000); // 20 phút trước

        // Đã nộp bài
        if (exam.status === 'SUBMITTED') {
            return { label: 'Đã nộp', variant: 'outline', disabled: true, action: null };
        }

        // Ca thi đã kết thúc
        if (now > endTime) {
            return { label: 'Đã kết thúc', variant: 'outline', disabled: true, action: null };
        }

        // Đang làm bài (IN_PROGRESS) → cho vào lại
        if (exam.status === 'IN_PROGRESS') {
            return { label: '↩ Tiếp tục làm bài', variant: 'primary', disabled: false, action: 'start' };
        }

        // Chưa đến giờ (trước 20 phút)
        if (now < earliestLogin) {
            return {
                label: `Mở lúc ${startTime.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`,
                variant: 'outline',
                disabled: true,
                action: null,
            };
        }

        // Trong khoảng 20 phút trước → Chờ
        if (now < startTime) {
            return { label: '⏳ Chờ đến giờ thi', variant: 'outline', disabled: false, action: 'wait' };
        }

        // Đã đến giờ thi → Vào thi
        return { label: '▶ Vào thi', variant: 'primary', disabled: false, action: 'start' };
    };

    /** Xử lý khi nhấn nút vào thi / chờ */
    const handleExamAction = async (exam, action) => {
        if (actionLoading) return;
        setActionLoading(exam.id);
        setError('');

        try {
            // Lấy thông tin student_exam qua JWT
            const examInfo = await studentAuthService.startExam(exam.id);

            // Đưa vào ExamContext (tương thích với luồng cũ)
            loginStudent({
                id: examInfo.studentExamId,
                accessCode: examInfo.accessCode,
                session: examInfo.session,
                showScore: examInfo.showScore,
                student: {
                    studentCode: studentInfo.studentCode,
                    fullName: studentInfo.fullName,
                },
            });

            const now = new Date();
            const startTime = new Date(examInfo.session.startTime);

            if (action === 'wait' || now < startTime) {
                // Chưa đến giờ → đi đến trang chờ
                navigate('/waiting');
            } else {
                // Đã đến giờ → bắt đầu thi ngay
                const snapshot = await examService.startExam(examInfo.studentExamId);
                startExam(snapshot, examInfo.session);
                navigate('/exam');
            }
        } catch (err) {
            setError(err.message || 'Không thể vào ca thi');
        } finally {
            setActionLoading(null);
        }
    };

    /** Format ngày giờ */
    const formatDateTime = (dateStr) => {
        if (!dateStr) return '-';
        const d = new Date(dateStr);
        return d.toLocaleString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    /** Nhãn trạng thái */
    const statusBadge = (exam) => {
        const map = {
            REGISTERED: { text: 'Chưa thi', cls: 'bg-gray-100 text-gray-700' },
            IN_PROGRESS: { text: 'Đang thi', cls: 'bg-blue-100 text-blue-700' },
            SUBMITTED: { text: 'Đã nộp', cls: 'bg-green-100 text-green-700' },
        };
        const badge = map[exam.status] || { text: exam.status, cls: 'bg-gray-100 text-gray-700' };
        return (
            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${badge.cls}`}>
                {badge.text}
            </span>
        );
    };

    return (
        <Layout>
            <div className="min-h-screen bg-gray-100">
                {/* Header */}
                <header className="bg-white border-b border-gray-200 shadow-sm">
                    <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
                        <div>
                            <h1 className="text-xl font-semibold text-gray-900">Hệ thống thi trực tuyến</h1>
                            <p className="text-sm text-gray-500 mt-0.5">
                                Xin chào, <strong>{studentInfo.fullName}</strong>
                                {studentInfo.className && ` — Lớp ${studentInfo.className}`}
                            </p>
                        </div>
                        <Button variant="outline" size="sm" onClick={handleLogout}>
                            Đăng xuất
                        </Button>
                    </div>
                </header>

                {/* Content */}
                <main className="max-w-5xl mx-auto px-4 py-6">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-gray-800">Danh sách ca thi</h2>
                        <button
                            onClick={loadExams}
                            className="text-sm text-primary-700 hover:text-primary-800 font-medium"
                        >
                            🔄 Làm mới
                        </button>
                    </div>

                    {error && (
                        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded px-4 py-3">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="text-center py-12 text-gray-500">Đang tải...</div>
                    ) : exams.length === 0 ? (
                        <div className="bg-white rounded-md border border-gray-200 p-8 text-center">
                            <p className="text-gray-500">Bạn chưa có ca thi nào.</p>
                            <p className="text-sm text-gray-400 mt-1">
                                Liên hệ giáo viên để được phân công vào ca thi.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {exams.map((exam) => {
                                const action = getExamAction(exam);
                                return (
                                    <div
                                        key={exam.id}
                                        className="bg-white rounded-md border border-gray-200 p-4 hover:shadow-sm transition-shadow"
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            {/* Thông tin ca thi */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h3 className="font-medium text-gray-900 truncate">
                                                        {exam.sessionName}
                                                    </h3>
                                                    {statusBadge(exam)}
                                                </div>
                                                <div className="text-sm text-gray-500 space-y-0.5">
                                                    {exam.subjectName && (
                                                        <p>📚 Môn: <span className="text-gray-700">{exam.subjectName}</span></p>
                                                    )}
                                                    <p>
                                                        🕐 {formatDateTime(exam.startTime)} — {formatDateTime(exam.endTime)}
                                                    </p>
                                                    <p>⏱ Thời gian: {exam.durationMinutes} phút</p>
                                                    {exam.status === 'SUBMITTED' && exam.showScore && exam.score !== null && exam.score !== undefined && (
                                                        <p className="font-medium text-green-700">
                                                            📊 Điểm: {Number(exam.score).toFixed(2)}
                                                        </p>
                                                    )}
                                                    {exam.status === 'SUBMITTED' && !exam.showScore && (
                                                        <p className="text-gray-500 italic text-xs">
                                                            Điểm sẽ được thông báo sau.
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Nút hành động */}
                                            <div className="flex-shrink-0">
                                                <Button
                                                    variant={action.variant}
                                                    size="sm"
                                                    disabled={action.disabled || actionLoading === exam.id}
                                                    onClick={() => action.action && handleExamAction(exam, action.action)}
                                                >
                                                    {actionLoading === exam.id ? 'Đang xử lý...' : action.label}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </main>
            </div>
        </Layout>
    );
}
