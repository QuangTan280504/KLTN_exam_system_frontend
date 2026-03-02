import { useState, useEffect } from 'react';
import { reportService } from '../../services/reportService';
import { examSessionService } from '../../services/examService';
import { useAdminAuth } from '../../context/AdminAuthContext';
import Button from '../../../components/common/Button';
import QuestionImages from '../../../components/common/QuestionImages';

export default function StudentExamDetailModal({ isOpen, onClose, studentExamId, sessionCreatedById }) {
    const { user } = useAdminAuth();
    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(false);
    const [editScore, setEditScore] = useState('');
    const [savingScore, setSavingScore] = useState(false);

    useEffect(() => {
        if (isOpen && studentExamId) {
            loadDetail();
        } else {
            setDetail(null);
        }
    }, [isOpen, studentExamId]);

    const loadDetail = async () => {
        try {
            setLoading(true);
            const data = await reportService.getStudentExamDetail(studentExamId);
            setDetail(data);
            setEditScore(data?.info?.score != null ? Number(data.info.score).toFixed(2) : '');
        } catch (error) {
            console.error('Error loading detail:', error);
            alert('Không thể tải chi tiết bài làm');
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async () => {
        try {
            setDownloading(true);
            await reportService.downloadStudentExamDetail(studentExamId);
        } catch (error) {
            console.error('Download error:', error);
            alert('Lỗi tải xuống');
        } finally {
            setDownloading(false);
        }
    };

    const handleSaveScore = async () => {
        const score = parseFloat(editScore);
        if (isNaN(score) || score < 0 || score > 10) {
            alert('Điểm phải từ 0 đến 10');
            return;
        }
        try {
            setSavingScore(true);
            await examSessionService.updateStudentExamScore(studentExamId, score);
            setDetail(prev => ({
                ...prev,
                info: { ...prev.info, score }
            }));
            alert('Cập nhật điểm thành công!');
        } catch (error) {
            console.error('Save score error:', error);
            alert('Lỗi cập nhật điểm: ' + (error.response?.data?.message || error.message));
        } finally {
            setSavingScore(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 transition-opacity" aria-hidden="true" onClick={onClose}>
                    <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
                </div>

                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
                    {/* Header */}
                    <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">
                            Chi tiết bài làm
                        </h3>
                        <div className="flex gap-2">
                            <Button
                                size="sm"
                                variant="primary"
                                onClick={handleDownload}
                                disabled={loading || !detail || downloading}
                            >
                                {downloading ? 'Đang tải...' : '📥 Tải bài làm'}
                            </Button>
                            <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
                                <span className="text-2xl">&times;</span>
                            </button>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="bg-gray-50 px-4 py-4 sm:p-6 max-h-[70vh] overflow-y-auto">
                        {loading ? (
                            <div className="text-center py-8 text-gray-500">Đang tải dữ liệu...</div>
                        ) : detail ? (
                            <div className="space-y-6">
                                {/* Student Info */}
                                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200 grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-500">Sinh viên</p>
                                        <p className="font-medium text-gray-900">{detail.info.studentName} ({detail.info.studentCode})</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Lớp</p>
                                        <p className="font-medium text-gray-900">{detail.info.className || '-'}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Điểm số</p>
                                        <p className="font-bold text-primary-600 text-lg">
                                            {detail.info.score != null ? Number(detail.info.score).toFixed(2) : '-'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Trạng thái</p>
                                        <p className="font-medium text-gray-900">{detail.info.status}</p>
                                    </div>
                                </div>

                                {/* Score Edit - chỉ hiển nếu là ADMIN hoặc giảng viên phụ trách ca thi */}
                                {detail.info.status === 'SUBMITTED' && (user?.role === 'ADMIN' || (sessionCreatedById && user?.id === sessionCreatedById)) && (
                                    <div className="bg-white p-4 rounded-md shadow-sm border border-amber-200">
                                        <h4 className="text-sm font-semibold text-gray-800 mb-2">Chỉnh sửa điểm (dành cho Phần III)</h4>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="number"
                                                step="0.25"
                                                min="0"
                                                max="10"
                                                value={editScore}
                                                onChange={(e) => setEditScore(e.target.value)}
                                                className="w-32 px-3 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-800"
                                            />
                                            <Button
                                                size="sm"
                                                onClick={handleSaveScore}
                                                disabled={savingScore}
                                            >
                                                {savingScore ? 'Đang lưu...' : 'Lưu điểm'}
                                            </Button>
                                            <span className="text-xs text-gray-500">(Điểm tự động: {detail.info.score != null ? Number(detail.info.score).toFixed(2) : '-'})</span>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1">
                                            Phần III không được chấm tự động. Giáo viên xem bài làm và chỉnh điểm tổng.
                                        </p>
                                    </div>
                                )}

                                {/* Questions */}
                                <div className="space-y-4">
                                    {detail.questions.map((q) => (
                                        <div key={q.id} className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                                            <div className="flex justify-between items-start mb-3">
                                                <h4 className="font-medium text-gray-900">Câu {q.index}: {q.content}</h4>
                                                <span className={`px-2 py-0.5 rounded text-xs font-semibold ${q.type === 'MCQ' ? (q.isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800') : q.type === 'SHORT_ANSWER' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-800'}`}>
                                                    {q.type === 'MCQ' ? (q.isCorrect ? 'ĐÚNG' : 'SAI') : q.type === 'SHORT_ANSWER' ? 'TRẢ LỜI NGẮN' : 'CHÙM CÂU HỎI'}
                                                </span>
                                            </div>

                                            {q.images && q.images.length > 0 && (
                                                <div className="ml-4 mb-3">
                                                    <QuestionImages images={q.images} />
                                                </div>
                                            )}

                                            {/* MCQ Options */}
                                            {q.type === 'MCQ' && (
                                                <div className="space-y-2 ml-4">
                                                    {!q.options.some(opt => opt.isSelected) && (
                                                        <div className="p-2 mb-2 bg-red-50 border border-red-100 text-red-700 text-sm rounded italic">
                                                            ⚠️ Thí sinh chưa chọn câu trả lời
                                                        </div>
                                                    )}
                                                    {q.options.map((opt) => {
                                                        let storedClass = "p-2 rounded border ";
                                                        if (opt.isSelected && opt.isCorrect) storedClass += "bg-green-50 border-green-200 text-green-900";
                                                        else if (opt.isSelected && !opt.isCorrect) storedClass += "bg-red-50 border-red-200 text-red-900";
                                                        else if (opt.isCorrect) storedClass += "bg-green-50 border-green-200 text-green-900 opacity-70";
                                                        else storedClass += "border-gray-100 text-gray-600";

                                                        return (
                                                            <div key={opt.id} className={storedClass}>
                                                                <span className="font-bold mr-2">{opt.label}.</span>
                                                                {opt.text}
                                                                {opt.isSelected && <span className="ml-2 text-xs font-bold">(Đã chọn)</span>}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}

                                            {/* Group SubQuestions */}
                                            {q.type === 'GROUP' && (
                                                <div className="space-y-3 ml-4 mt-2">
                                                    {q.subQuestions.map((sub) => (
                                                        <div key={sub.id} className="bg-gray-50 p-3 rounded border border-gray-200">
                                                            <p className="mb-2 font-medium">{sub.label}) {sub.content}</p>
                                                            <div className="flex gap-4 text-sm">
                                                                <span className={sub.userSelected === true ? "font-bold text-blue-600" : ""}>
                                                                    Chọn: {sub.userSelected === true ? "Đúng" : sub.userSelected === false ? "Sai" : "Chưa chọn"}
                                                                </span>
                                                                <span className="text-gray-400">|</span>
                                                                <span className="text-green-600">
                                                                    Đáp án: {sub.isCorrectAnswer ? "Đúng" : "Sai"}
                                                                </span>
                                                                <span className="text-gray-400">|</span>
                                                                <span className={`font-bold ${sub.isUserCorrect ? "text-green-600" : "text-red-600"}`}>
                                                                    Kết quả: {sub.isUserCorrect ? "ĐÚNG" : "SAI"}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {/* Short Answer */}
                                            {q.type === 'SHORT_ANSWER' && (
                                                <div className="ml-4 mt-2 space-y-3">
                                                    <div className="bg-blue-50 p-3 rounded border border-blue-200">
                                                        <p className="text-xs text-gray-500 mb-1 font-medium">Bài làm của thí sinh:</p>
                                                        <p className="text-sm text-gray-900 whitespace-pre-wrap">
                                                            {q.studentAnswer || <span className="italic text-gray-400">(Chưa trả lời)</span>}
                                                        </p>
                                                    </div>
                                                    {q.sampleAnswer && (
                                                        <div className="bg-green-50 p-3 rounded border border-green-200">
                                                            <p className="text-xs text-gray-500 mb-1 font-medium">Đáp án mẫu:</p>
                                                            <p className="text-sm text-green-800 whitespace-pre-wrap">{q.sampleAnswer}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-500">Không có dữ liệu bài làm</div>
                        )}
                    </div>

                    <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse border-t border-gray-200">
                        <Button
                            variant="primary"
                            onClick={onClose}
                        >
                            Đóng
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
