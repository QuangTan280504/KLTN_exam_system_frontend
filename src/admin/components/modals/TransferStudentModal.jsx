import { useState, useEffect } from 'react';
import { examSessionService } from '../../services/examService';
import Button from '../../../components/common/Button';

/**
 * Modal chuyển ca thi cho HS vắng.
 * Props:
 *   isOpen, onClose, sessionId (session gốc), studentExamRow (row từ bảng), onTransferred (callback)
 */
export default function TransferStudentModal({ isOpen, onClose, sessionId, studentExamRow, onTransferred }) {
    const [equivalents, setEquivalents] = useState({ sameMatrix: [], sameSubjectDiffMatrix: [], gradeLevel: null });
    const [selectedSessionId, setSelectedSessionId] = useState('');
    const [loading, setLoading] = useState(false);
    const [transferring, setTransferring] = useState(false);

    useEffect(() => {
        if (isOpen && sessionId) {
            loadEquivalents();
            setSelectedSessionId('');
        }
    }, [isOpen, sessionId]);

    const loadEquivalents = async () => {
        try {
            setLoading(true);
            const data = await examSessionService.getEquivalentSessions(sessionId);
            setEquivalents(data);
        } catch (error) {
            console.error('Error loading equivalent sessions:', error);
            alert('Không thể tải danh sách ca thi tương đương');
        } finally {
            setLoading(false);
        }
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('vi-VN', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit', hour12: false
        }).format(date);
    };

    const getStatusLabel = (status) => {
        if (status === 'DRAFT') return 'Nháp';
        if (status === 'ACTIVE') return 'Đang diễn ra';
        return status;
    };

    const handleTransfer = async () => {
        if (!selectedSessionId) {
            alert('Vui lòng chọn ca thi đích');
            return;
        }

        const studentName = studentExamRow?.student?.fullName || 'học sinh';
        if (!window.confirm(`Xác nhận chuyển ${studentName} sang ca thi đã chọn?`)) return;

        try {
            setTransferring(true);
            const result = await examSessionService.transferStudent(selectedSessionId, studentExamRow.id);
            alert(result.message || 'Chuyển ca thi thành công!');
            onTransferred?.();
            onClose();
        } catch (error) {
            const msg = error.response?.data?.message || 'Lỗi khi chuyển ca thi';
            alert(msg);
        } finally {
            setTransferring(false);
        }
    };

    if (!isOpen) return null;

    const hasAny = equivalents.sameMatrix.length > 0
        || equivalents.sameSubjectDiffMatrix.length > 0;
    const studentName = studentExamRow?.student?.fullName || '';
    const studentClass = studentExamRow?.student?.className || '';
    const gradeLevel = equivalents.gradeLevel || '';

    /** Render 1 radio option cho 1 session */
    const renderOption = (s, borderColor = 'primary') => {
        const colors = {
            primary: { active: 'border-primary-500 bg-primary-50', inactive: 'border-gray-200 hover:bg-gray-50' },
            yellow: { active: 'border-yellow-500 bg-yellow-50', inactive: 'border-gray-200 hover:bg-gray-50' },
            orange: { active: 'border-orange-500 bg-orange-50', inactive: 'border-gray-200 hover:bg-gray-50' },
        };
        const c = colors[borderColor] || colors.primary;

        return (
            <label
                key={s.id}
                className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedSessionId === s.id ? c.active : c.inactive
                }`}
            >
                <input
                    type="radio"
                    name="targetSession"
                    value={s.id}
                    checked={selectedSessionId === s.id}
                    onChange={() => setSelectedSessionId(s.id)}
                    className="mt-1"
                />
                <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{s.name}</p>
                    <p className="text-xs text-gray-500">
                        {s.className && <span>Lớp: <span className="font-medium">{s.className}</span> · </span>}
                        {s.matrixName && <span>Đề: {s.matrixName} · </span>}
                        {formatDateTime(s.startTime)} — {getStatusLabel(s.status)}
                    </p>
                </div>
            </label>
        );
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[80vh] overflow-y-auto">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Chuyển ca thi</h3>
                    <p className="text-sm text-gray-500 mt-1">
                        Học sinh: <span className="font-medium text-gray-700">{studentName}</span>
                        {studentClass && <span> — Lớp: {studentClass}</span>}
                    </p>
                </div>

                {/* Body */}
                <div className="px-6 py-4 space-y-4">
                    {loading ? (
                        <div className="text-center text-gray-500 py-6">Đang tải...</div>
                    ) : !hasAny ? (
                        <div className="text-center text-gray-500 py-6">
                            Không có ca thi tương đương khả dụng (cùng khối {gradeLevel}, cùng môn, chưa kết thúc).
                        </div>
                    ) : (
                        <>
                            {/* Mức 1: Cùng ma trận đề + cùng khối */}
                            {equivalents.sameMatrix.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-semibold text-green-700 mb-2">
                                        ✅ Cùng đề — Khối {gradeLevel}
                                    </h4>
                                    <div className="space-y-2">
                                        {equivalents.sameMatrix.map((s) => renderOption(s, 'primary'))}
                                    </div>
                                </div>
                            )}

                            {/* Mức 2: Cùng môn + cùng khối nhưng khác đề */}
                            {equivalents.sameSubjectDiffMatrix.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-semibold text-orange-700 mb-2">
                                        🔶 Cùng môn nhưng khác ma trận đề — Khối {gradeLevel}
                                    </h4>
                                    <div className="space-y-2">
                                        {equivalents.sameSubjectDiffMatrix.map((s) => renderOption(s, 'orange'))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
                    <Button variant="outline" onClick={onClose} disabled={transferring}>
                        Hủy
                    </Button>
                    <Button
                        onClick={handleTransfer}
                        disabled={!selectedSessionId || transferring || loading}
                    >
                        {transferring ? 'Đang chuyển...' : 'Chuyển ca thi'}
                    </Button>
                </div>
            </div>
        </div>
    );
}
