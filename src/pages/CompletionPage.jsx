import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/common/Layout';
import Button from '../components/common/Button';
import { useExam } from '../context/ExamContext';

// Trang hiển thị sau khi nộp bài thi
export default function CompletionPage() {
    const navigate = useNavigate();
    const { studentExam, clearExamData } = useExam();
    const [submitResult, setSubmitResult] = useState(null);

    // Lấy kết quả từ localStorage (được lưu khi submit)
    useEffect(() => {
        const saved = localStorage.getItem('exam_submit_result');
        if (saved) {
            try {
                setSubmitResult(JSON.parse(saved));
            } catch (e) { /* ignore */ }
        }
    }, []);

    const handleFinish = () => {
        localStorage.removeItem('exam_submit_result');
        clearExamData();
        navigate('/exam-sessions');
    };

    const showScore = studentExam?.showScore ?? false;

    const submissionTime = new Date().toLocaleString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });

    return (
        <Layout>
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="w-full max-w-md">
                    <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8 text-center">
                        {/* Success icon */}
                        <div className="flex justify-center mb-6">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                                <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                        </div>

                        {/* Success message */}
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">
                            Nộp bài thành công
                        </h1>
                        <p className="text-gray-600 mb-8">
                            Bạn đã hoàn thành bài thi. Cảm ơn bạn đã tham gia!
                        </p>

                        {/* Submission info */}
                        <div className="bg-gray-50 rounded-lg p-4 mb-6 space-y-3 text-left">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Thời gian nộp:</span>
                                <span className="font-medium text-gray-900">{submissionTime}</span>
                            </div>
                        </div>

                        {/* Hiển thị điểm nếu GV cho phép */}
                        {showScore && submitResult?.score !== undefined ? (
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                                <p className="text-lg font-bold text-green-800">
                                    📊 Điểm tự động: {Number(submitResult.score).toFixed(2)}/10
                                </p>
                                {submitResult.mcqCorrect !== undefined && (
                                    <p className="text-sm text-green-700 mt-1">
                                        Phần I: {submitResult.mcqCorrect} câu đúng • Phần II: {submitResult.groupCorrect} ý đúng
                                    </p>
                                )}
                                {submitResult.hasShortAnswer && (
                                    <p className="text-xs text-amber-700 mt-2 bg-amber-50 border border-amber-200 rounded px-2 py-1">
                                        ⚠️ Phần III (Trả lời ngắn) chưa được chấm. Điểm cuối cùng sẽ được cập nhật sau khi giáo viên chấm bài.
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                                <p className="text-sm text-blue-800">
                                    Kết quả thi sẽ được thông báo sau khi giáo viên công bố điểm.
                                </p>
                            </div>
                        )}

                        {/* Finish button */}
                        <Button
                            variant="primary"
                            size="lg"
                            fullWidth
                            onClick={handleFinish}
                        >
                            Hoàn thành
                        </Button>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
