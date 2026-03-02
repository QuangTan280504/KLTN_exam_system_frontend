/**
 * Trang thống kê (Dashboard) dành cho Tổ trưởng bộ môn (HOD)
 * Hiển thị: Thống kê tổng quan, biểu đồ ca thi, thống kê GV-Lớp
 */
import { useState, useEffect } from 'react';
import { hodService } from '../services/hodService';

export default function HodDashboard() {
    const [stats, setStats] = useState({
        classesCount: 0,
        lecturersCount: 0,
        examSessionsCount: 0,
        studentExamsCount: 0,
    });
    const [lecturerClassStats, setLecturerClassStats] = useState([]);
    const [examSessionStats, setExamSessionStats] = useState([]);
    const [scoreChartData, setScoreChartData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAllData();
    }, []);

    /** Tải toàn bộ dữ liệu thống kê */
    const loadAllData = async () => {
        try {
            setLoading(true);
            const [statsData, lecturerData, sessionData, scoreData] = await Promise.all([
                hodService.getDashboardStats(),
                hodService.getLecturerClassStats(),
                hodService.getExamSessionStats(),
                hodService.getScoreChartData(),
            ]);
            setStats(statsData);
            setLecturerClassStats(lecturerData);
            setExamSessionStats(sessionData);
            setScoreChartData(scoreData);
        } catch (error) {
            console.error('Lỗi tải dữ liệu thống kê:', error);
        } finally {
            setLoading(false);
        }
    };

    /** Component thẻ thống kê */
    const StatCard = ({ title, value, icon, color }) => (
        <div className="bg-white rounded-md border border-gray-200 p-6">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-600 mb-1">{title}</p>
                    <p className={`text-3xl font-semibold ${color}`}>
                        {loading ? '...' : value}
                    </p>
                </div>
                <div className="text-4xl">{icon}</div>
            </div>
        </div>
    );

    /** Lấy màu trạng thái ca thi */
    const getStatusBadge = (status) => {
        const styles = {
            DRAFT: 'bg-gray-100 text-gray-700',
            ACTIVE: 'bg-green-100 text-green-700',
            COMPLETED: 'bg-blue-100 text-blue-700',
            CANCELLED: 'bg-red-100 text-red-700',
        };
        const labels = {
            DRAFT: 'Nháp',
            ACTIVE: 'Đang mở',
            COMPLETED: 'Hoàn thành',
            CANCELLED: 'Đã hủy',
        };
        return (
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${styles[status] || styles.DRAFT}`}>
                {labels[status] || status}
            </span>
        );
    };

    /** Tính điểm tối đa cho biểu đồ */
    const maxScore = Math.max(...scoreChartData.map((d) => d.avgScore), 10);

    return (
        <div className="space-y-6">
            {/* Tiêu đề trang */}
            <div>
                <h1 className="text-2xl font-semibold text-gray-900">
                    Thống kê Tổ trưởng bộ môn
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                    Tổng quan hoạt động: ca thi, điểm trung bình, giáo viên - lớp học
                </p>
            </div>

            {/* Thẻ thống kê tổng quan */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Lớp học"
                    value={stats.classesCount}
                    icon="🏫"
                    color="text-primary-800"
                />
                <StatCard
                    title="Giáo viên"
                    value={stats.lecturersCount}
                    icon="👨‍🏫"
                    color="text-blue-600"
                />
                <StatCard
                    title="Ca thi"
                    value={stats.examSessionsCount}
                    icon="🕐"
                    color="text-green-600"
                />
                <StatCard
                    title="Bài thi"
                    value={stats.studentExamsCount}
                    icon="📝"
                    color="text-gray-700"
                />
            </div>

            {/* Biểu đồ điểm trung bình theo ca thi */}
            <div className="bg-white rounded-md border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    📊 Điểm trung bình theo ca thi
                </h2>
                {loading ? (
                    <div className="text-center text-gray-500 py-8">Đang tải...</div>
                ) : scoreChartData.length === 0 ? (
                    <div className="text-center text-gray-400 py-8">Chưa có dữ liệu</div>
                ) : (
                    <div className="space-y-3">
                        {scoreChartData.map((item, index) => (
                            <div key={index} className="flex items-center gap-3">
                                <div className="w-36 text-sm text-gray-700 truncate" title={item.sessionName}>
                                    {item.sessionName}
                                </div>
                                <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                                    <div
                                        className="bg-primary-600 h-full rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                                        style={{ width: `${Math.max((item.avgScore / maxScore) * 100, 5)}%` }}
                                    >
                                        <span className="text-xs text-white font-medium">
                                            {item.avgScore}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Thống kê giáo viên - lớp */}
                <div className="bg-white rounded-md border border-gray-200 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">
                        👨‍🏫 Giáo viên phụ trách lớp
                    </h2>
                    {loading ? (
                        <div className="text-center text-gray-500 py-8">Đang tải...</div>
                    ) : lecturerClassStats.length === 0 ? (
                        <div className="text-center text-gray-400 py-8">Chưa có dữ liệu</div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {lecturerClassStats.map((item) => (
                                <div key={item.id} className="py-3 flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-gray-900">{item.fullName}</p>
                                        <p className="text-sm text-gray-500">{item.email}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-semibold text-primary-800">
                                            {item.classCount} lớp
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {item.classNames.join(', ')}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Thống kê ca thi */}
                <div className="bg-white rounded-md border border-gray-200 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">
                        🕐 Ca thi gần đây
                    </h2>
                    {loading ? (
                        <div className="text-center text-gray-500 py-8">Đang tải...</div>
                    ) : examSessionStats.length === 0 ? (
                        <div className="text-center text-gray-400 py-8">Chưa có dữ liệu</div>
                    ) : (
                        <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
                            {examSessionStats.slice(0, 10).map((session) => (
                                <div key={session.id} className="py-3">
                                    <div className="flex items-center justify-between mb-1">
                                        <p className="font-medium text-gray-900 text-sm">
                                            {session.name}
                                        </p>
                                        {getStatusBadge(session.status)}
                                    </div>
                                    <p className="text-xs text-gray-500 mb-1">
                                        {session.subjectName}
                                    </p>
                                    <div className="flex gap-4 text-xs text-gray-600">
                                        <span>
                                            Thí sinh: {session.submittedCount}/{session.totalStudents}
                                        </span>
                                        <span>
                                            Điểm TB: <strong className="text-primary-800">{session.avgScore}</strong>
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
