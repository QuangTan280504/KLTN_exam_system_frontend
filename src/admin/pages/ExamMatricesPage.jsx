import { useState, useEffect } from 'react';
import { examMatrixService } from '../services/examService';
import { questionPoolService } from '../services/questionPoolService';
import { subjectService } from '../services/subjectService';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

// --- Helper: empty templates for custom questions ---
const emptyMCQ = () => ({
    type: 'MCQ',
    content: '',
    cognitive_level: 1,
    data: {
        options: [
            { id: '', text: '', label: 'A' },
            { id: '', text: '', label: 'B' },
            { id: '', text: '', label: 'C' },
            { id: '', text: '', label: 'D' },
        ],
        correct_option_id: '',
    },
    _correctIdx: 0, // local UI helper
});

const emptyGROUP = () => ({
    type: 'GROUP',
    content: '',
    cognitive_level: 1,
    data: {
        sub_questions: [
            { id: '', text: '', label: 'a', is_correct: true },
            { id: '', text: '', label: 'b', is_correct: false },
            { id: '', text: '', label: 'c', is_correct: true },
            { id: '', text: '', label: 'd', is_correct: false },
        ],
    },
});

const emptySHORT_ANSWER = () => ({
    type: 'SHORT_ANSWER',
    content: '',
    cognitive_level: 1,
    data: { sample_answer: '' },
});

export default function ExamMatricesPage() {
    const [matrices, setMatrices] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [pools, setPools] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingMatrix, setEditingMatrix] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        subjectId: '',
        duration: 90,
        mcqRules: [{ pool_id: '', count: 12, cognitive_level: 1 }],
        groupRules: [{ pool_id: '', count: 4, cognitive_level: 1 }],
        shortAnswerRules: [],
        customMCQ: [],
        customGROUP: [],
        customSHORT_ANSWER: [],
    });
    const [error, setError] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        if (formData.subjectId) {
            loadPools(formData.subjectId);
        } else {
            setPools([]);
        }
    }, [formData.subjectId]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [matricesData, subjectsData] = await Promise.all([
                examMatrixService.getAll(),
                subjectService.getAll()
            ]);
            setMatrices(matricesData);
            setSubjects(subjectsData);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadPools = async (subjectId) => {
        try {
            const data = await questionPoolService.getAll(subjectId);
            setPools(data);
        } catch (error) {
            console.error('Error loading pools:', error);
        }
    };

    const handleCreate = () => {
        setEditingMatrix(null);
        setFormData({
            name: '',
            subjectId: '',
            duration: 90,
            mcqRules: [{ pool_id: '', count: 12, cognitive_level: 1 }],
            groupRules: [{ pool_id: '', count: 4, cognitive_level: 1 }],
            shortAnswerRules: [],
            customMCQ: [],
            customGROUP: [],
            customSHORT_ANSWER: [],
        });
        setIsModalOpen(true);
    };

    const handleEdit = async (matrix) => {
        setEditingMatrix(matrix);

        // Build base form data
        const base = {
            name: matrix.name,
            subjectId: matrix.subjectId || matrix.subject?.id || '',
            duration: matrix.duration || 90,
            mcqRules: matrix.settings?.mcq_rules?.length > 0
                ? matrix.settings.mcq_rules
                : [{ pool_id: '', count: matrix.totalMcqCount || 0, cognitive_level: 1 }],
            groupRules: matrix.settings?.group_rules?.length > 0
                ? matrix.settings.group_rules
                : [{ pool_id: '', count: matrix.totalGroupCount || 0, cognitive_level: 1 }],
            shortAnswerRules: matrix.settings?.short_answer_rules || [],
            customMCQ: [],
            customGROUP: [],
            customSHORT_ANSWER: [],
        };

        setFormData(base);
        setIsModalOpen(true);

        // Fetch existing fixed questions and convert to editable form items
        const hasFixed = (matrix.settings?.fixed_mcq_ids?.length > 0) ||
            (matrix.settings?.fixed_group_ids?.length > 0) ||
            (matrix.settings?.fixed_short_answer_ids?.length > 0);

        if (hasFixed) {
            try {
                const fixed = await examMatrixService.getFixedQuestions(matrix.id);
                const toMCQ = (fixed.mcq || []).map(q => {
                    const correctIdx = q.data?.options?.findIndex(o => o.id === q.data?.correct_option_id);
                    return {
                        _existingId: q.id,
                        type: 'MCQ',
                        content: q.content,
                        cognitive_level: q.cognitiveLevel || 1,
                        data: q.data || { options: [{ id: '', text: '', label: 'A' }, { id: '', text: '', label: 'B' }, { id: '', text: '', label: 'C' }, { id: '', text: '', label: 'D' }], correct_option_id: '' },
                        _correctIdx: correctIdx >= 0 ? correctIdx : 0,
                    };
                });
                const toGROUP = (fixed.group || []).map(q => ({
                    _existingId: q.id,
                    type: 'GROUP',
                    content: q.content,
                    cognitive_level: q.cognitiveLevel || 1,
                    data: q.data || { sub_questions: [{ id: '', text: '', label: 'a', is_correct: true }, { id: '', text: '', label: 'b', is_correct: false }, { id: '', text: '', label: 'c', is_correct: true }, { id: '', text: '', label: 'd', is_correct: false }] },
                }));
                const toSA = (fixed.shortAnswer || []).map(q => ({
                    _existingId: q.id,
                    type: 'SHORT_ANSWER',
                    content: q.content,
                    cognitive_level: q.cognitiveLevel || 1,
                    data: q.data || { sample_answer: '' },
                }));
                setFormData(prev => ({
                    ...prev,
                    customMCQ: [...toMCQ, ...prev.customMCQ],
                    customGROUP: [...toGROUP, ...prev.customGROUP],
                    customSHORT_ANSWER: [...toSA, ...prev.customSHORT_ANSWER],
                }));
            } catch (err) {
                console.error('Error loading fixed questions:', err);
            }
        }
    };

    const addRule = (type) => {
        const key = type === 'MCQ' ? 'mcqRules' : type === 'GROUP' ? 'groupRules' : 'shortAnswerRules';
        const defaultCount = type === 'MCQ' ? 4 : 1;
        setFormData({
            ...formData,
            [key]: [...formData[key], { pool_id: '', count: defaultCount, cognitive_level: 1 }]
        });
    };

    const removeRule = (type, index) => {
        const key = type === 'MCQ' ? 'mcqRules' : type === 'GROUP' ? 'groupRules' : 'shortAnswerRules';
        const newRules = formData[key].filter((_, i) => i !== index);
        if (type === 'SHORT_ANSWER') {
            setFormData({ ...formData, [key]: newRules });
        } else {
            setFormData({ ...formData, [key]: newRules.length > 0 ? newRules : [{ pool_id: '', count: 0, cognitive_level: 1 }] });
        }
    };

    const updateRule = (type, index, field, value) => {
        const key = type === 'MCQ' ? 'mcqRules' : type === 'GROUP' ? 'groupRules' : 'shortAnswerRules';
        const newRules = [...formData[key]];
        newRules[index] = { ...newRules[index], [field]: field === 'count' || field === 'cognitive_level' ? parseInt(value) || 0 : value };
        setFormData({ ...formData, [key]: newRules });
    };

    // --- Custom question helpers ---
    const addCustomQuestion = (type) => {
        const key = `custom${type}`;
        const template = type === 'MCQ' ? emptyMCQ() : type === 'GROUP' ? emptyGROUP() : emptySHORT_ANSWER();
        setFormData({ ...formData, [key]: [...formData[key], template] });
    };

    const removeCustomQuestion = (type, index) => {
        const key = `custom${type}`;
        setFormData({ ...formData, [key]: formData[key].filter((_, i) => i !== index) });
    };

    const updateCustomQuestion = (type, index, field, value) => {
        const key = `custom${type}`;
        const items = [...formData[key]];
        if (field.includes('.')) {
            // Nested field like "data.sample_answer"
            const [parent, child] = field.split('.');
            items[index] = { ...items[index], [parent]: { ...items[index][parent], [child]: value } };
        } else {
            items[index] = { ...items[index], [field]: field === 'cognitive_level' ? parseInt(value) || 1 : value };
        }
        setFormData({ ...formData, [key]: items });
    };

    const updateMCQOption = (qIdx, optIdx, value) => {
        const items = [...formData.customMCQ];
        const options = [...items[qIdx].data.options];
        options[optIdx] = { ...options[optIdx], text: value };
        items[qIdx] = { ...items[qIdx], data: { ...items[qIdx].data, options } };
        setFormData({ ...formData, customMCQ: items });
    };

    const setMCQCorrectOption = (qIdx, optIdx) => {
        const items = [...formData.customMCQ];
        items[qIdx] = { ...items[qIdx], _correctIdx: optIdx };
        setFormData({ ...formData, customMCQ: items });
    };

    const updateGroupSub = (qIdx, subIdx, field, value) => {
        const items = [...formData.customGROUP];
        const subs = [...items[qIdx].data.sub_questions];
        subs[subIdx] = { ...subs[subIdx], [field]: field === 'is_correct' ? value === 'true' || value === true : value };
        items[qIdx] = { ...items[qIdx], data: { ...items[qIdx].data, sub_questions: subs } };
        setFormData({ ...formData, customGROUP: items });
    };



    const handleDelete = async (matrix) => {
        if (!confirm(`Bạn có chắc muốn xóa ma trận "${matrix.name}"?`)) return;

        try {
            await examMatrixService.delete(matrix.id);
            await loadData();
        } catch (error) {
            alert('Không thể xóa: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const mcqCount = formData.mcqRules.reduce((sum, r) => sum + (parseInt(r.count) || 0), 0);
        const groupCount = formData.groupRules.reduce((sum, r) => sum + (parseInt(r.count) || 0), 0);
        const shortAnswerCount = formData.shortAnswerRules.reduce((sum, r) => sum + (parseInt(r.count) || 0), 0);

        // Separate existing (has _existingId) vs new custom questions
        const existingMCQ = formData.customMCQ.filter(q => q._existingId);
        const newMCQ = formData.customMCQ.filter(q => !q._existingId);
        const existingGROUP = formData.customGROUP.filter(q => q._existingId);
        const newGROUP = formData.customGROUP.filter(q => !q._existingId);
        const existingSA = formData.customSHORT_ANSWER.filter(q => q._existingId);
        const newSA = formData.customSHORT_ANSWER.filter(q => !q._existingId);

        // Build updateQuestions array for existing questions
        const updateQuestions = [
            ...existingMCQ.map(q => ({
                id: q._existingId,
                content: q.content,
                cognitive_level: q.cognitive_level,
                data: {
                    options: q.data.options,
                    correct_option_id: q.data.options[q._correctIdx]?.id || q.data.options[q._correctIdx]?.label || '',
                },
            })),
            ...existingGROUP.map(q => ({
                id: q._existingId,
                content: q.content,
                cognitive_level: q.cognitive_level,
                data: q.data,
            })),
            ...existingSA.map(q => ({
                id: q._existingId,
                content: q.content,
                cognitive_level: q.cognitive_level,
                data: q.data,
            })),
        ];

        // Build customQuestions array for NEW questions only
        const customQuestions = [
            ...newMCQ.map(q => ({
                type: 'MCQ',
                content: q.content,
                cognitive_level: q.cognitive_level,
                data: {
                    options: q.data.options,
                    correct_option_id: q.data.options[q._correctIdx]?.id || q.data.options[q._correctIdx]?.label || '',
                },
            })),
            ...newGROUP.map(q => ({
                type: 'GROUP',
                content: q.content,
                cognitive_level: q.cognitive_level,
                data: q.data,
            })),
            ...newSA.map(q => ({
                type: 'SHORT_ANSWER',
                content: q.content,
                cognitive_level: q.cognitive_level,
                data: q.data,
            })),
        ];

        // Derive fixed IDs from existing items
        const fixedMcqIds = existingMCQ.map(q => q._existingId);
        const fixedGroupIds = existingGROUP.map(q => q._existingId);
        const fixedShortAnswerIds = existingSA.map(q => q._existingId);

        const payload = {
            name: formData.name,
            duration: parseInt(formData.duration),
            totalMcqCount: mcqCount + formData.customMCQ.length,
            totalGroupCount: groupCount + formData.customGROUP.length,
            totalShortAnswerCount: shortAnswerCount + formData.customSHORT_ANSWER.length,
            settings: {
                mcq_rules: formData.mcqRules.filter(r => r.pool_id),
                group_rules: formData.groupRules.filter(r => r.pool_id),
                ...(formData.shortAnswerRules.filter(r => r.pool_id).length > 0
                    ? { short_answer_rules: formData.shortAnswerRules.filter(r => r.pool_id) }
                    : {}),
                // Preserve existing fixed question IDs
                ...(fixedMcqIds.length > 0 ? { fixed_mcq_ids: fixedMcqIds } : {}),
                ...(fixedGroupIds.length > 0 ? { fixed_group_ids: fixedGroupIds } : {}),
                ...(fixedShortAnswerIds.length > 0 ? { fixed_short_answer_ids: fixedShortAnswerIds } : {}),
            },
            ...(customQuestions.length > 0 ? { customQuestions } : {}),
            ...(updateQuestions.length > 0 ? { updateQuestions } : {}),
        };

        if (formData.subjectId && formData.subjectId.trim() !== '') {
            payload.subjectId = formData.subjectId;
        }

        try {
            if (editingMatrix) {
                await examMatrixService.update(editingMatrix.id, payload);
            } else {
                await examMatrixService.create(payload);
            }
            setIsModalOpen(false);
            await loadData();
        } catch (error) {
            console.error('Submit error:', error);
            setError(error.response?.data?.message || 'Có lỗi xảy ra');
        }
    };

    const columns = [
        { header: 'Tên ma trận', accessor: 'name' },
        { header: 'Môn học', render: (row) => subjects.find(s => s.id === row.subjectId)?.name || '-' },
        { header: 'Thời gian (phút)', accessor: 'duration' },
        {
            header: 'Cấu trúc',
            render: (row) => {
                const mcqCount = row.settings?.mcq_rules?.reduce((acc, r) => acc + r.count, 0) || 0;
                const groupCount = row.settings?.group_rules?.reduce((acc, r) => acc + r.count, 0) || 0;
                const saCount = row.settings?.short_answer_rules?.reduce((acc, r) => acc + r.count, 0) || 0;
                const fixedMcq = row.settings?.fixed_mcq_ids?.length || 0;
                const fixedGroup = row.settings?.fixed_group_ids?.length || 0;
                const fixedSA = row.settings?.fixed_short_answer_ids?.length || 0;
                const totalMcq = mcqCount + fixedMcq;
                const totalGroup = groupCount + fixedGroup;
                const totalSA = saCount + fixedSA;
                let parts = [`MCQ: ${totalMcq}`, `GROUP: ${totalGroup}`];
                if (totalSA > 0) parts.push(`TLNG: ${totalSA}`);
                let extra = [];
                if (fixedMcq) extra.push(`${fixedMcq} MCQ riêng`);
                if (fixedGroup) extra.push(`${fixedGroup} GROUP riêng`);
                if (fixedSA) extra.push(`${fixedSA} TLNG riêng`);
                return parts.join(', ') + (extra.length ? ` (${extra.join(', ')})` : '');
            }
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900">Quản lý ma trận đề</h1>
                    <p className="text-sm text-gray-600 mt-1">
                        Định nghĩa cấu trúc đề thi (số câu MCQ, GROUP, thời gian)
                    </p>
                </div>
                <Button onClick={handleCreate}>
                    + Tạo ma trận
                </Button>
            </div>

            <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-gray-500">Đang tải...</div>
                ) : (
                    <Table
                        columns={columns}
                        data={matrices}
                        actions={(row) => (
                            <>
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
                    />
                )}
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingMatrix ? 'Sửa ma trận đề' : 'Tạo ma trận đề mới'}
                size="lg"
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Tên ma trận"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Ví dụ: Đề thi Tin học THPT 2024"
                        required
                    />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Môn học <span className="text-red-600">*</span>
                        </label>
                        <select
                            value={formData.subjectId}
                            onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-800"
                        >
                            <option value="">-- Chọn môn học --</option>
                            {subjects.map(s => (
                                <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Thời gian (phút)"
                            type="number"
                            value={formData.duration}
                            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                            required
                            min="1"
                        />
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Tổng điểm dự kiến</label>
                            <div className="px-3 py-2 bg-blue-50 border border-blue-200 rounded text-blue-700 font-bold">
                                {((formData.mcqRules.reduce((s, r) => s + (parseInt(r.count) || 0), 0) + formData.customMCQ.length) * 0.25 +
                                    (formData.groupRules.reduce((s, r) => s + (parseInt(r.count) || 0), 0) + formData.customGROUP.length) * 1.0).toFixed(2)} / 10.00
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-gray-200 pt-4">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-sm font-semibold text-gray-900">PHẦN I. CÂU HỎI TRẮC NGHIỆM</h3>
                            <div className="flex gap-2">
                                <Button type="button" size="sm" variant="outline" onClick={() => addRule('MCQ')}>
                                    + Quy tắc từ gói
                                </Button>
                                <Button type="button" size="sm" variant="secondary" onClick={() => addCustomQuestion('MCQ')}>
                                    + Câu hỏi riêng
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-3">
                            {formData.mcqRules.map((rule, idx) => (
                                <div key={idx} className="bg-gray-50 p-4 rounded border border-gray-100 relative group">
                                    {formData.mcqRules.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeRule('MCQ', idx)}
                                            className="absolute -top-2 -right-2 bg-white border border-red-200 text-red-600 rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                                        >
                                            ×
                                        </button>
                                    )}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">Gói câu hỏi</label>
                                            <select
                                                value={rule.pool_id}
                                                onChange={(e) => updateRule('MCQ', idx, 'pool_id', e.target.value)}
                                                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                                required
                                            >
                                                <option value="">-- Chọn gói --</option>
                                                {pools.map(p => (
                                                    <option key={p.id} value={p.id}>{p.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">Mức độ</label>
                                            <select
                                                value={rule.cognitive_level}
                                                onChange={(e) => updateRule('MCQ', idx, 'cognitive_level', e.target.value)}
                                                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                            >
                                                <option value={1}>Biết</option>
                                                <option value={2}>Hiểu</option>
                                                <option value={3}>Vận dụng</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">Số câu</label>
                                            <input
                                                type="number"
                                                value={rule.count}
                                                onChange={(e) => updateRule('MCQ', idx, 'count', e.target.value)}
                                                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                                min="1"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Custom MCQ questions (existing + new) */}
                        {formData.customMCQ.map((q, qIdx) => (
                            <div key={qIdx} className="mt-3 bg-blue-50 p-4 rounded border border-blue-200 relative group">
                                <button
                                    type="button"
                                    onClick={() => removeCustomQuestion('MCQ', qIdx)}
                                    className="absolute -top-2 -right-2 bg-white border border-red-200 text-red-600 rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                                >
                                    ×
                                </button>
                                <p className="text-xs font-semibold text-blue-700 mb-2">Câu MCQ riêng #{qIdx + 1}{q._existingId ? ' (đã lưu)' : ' (mới)'}</p>
                                <div className="space-y-2">
                                    <textarea
                                        value={q.content}
                                        onChange={(e) => updateCustomQuestion('MCQ', qIdx, 'content', e.target.value)}
                                        placeholder="Nội dung câu hỏi..."
                                        className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                        rows={2}
                                        required
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        {q.data.options.map((opt, optIdx) => (
                                            <div key={optIdx} className="flex items-center gap-2">
                                                <input
                                                    type="radio"
                                                    name={`mcq_correct_${qIdx}`}
                                                    checked={q._correctIdx === optIdx}
                                                    onChange={() => setMCQCorrectOption(qIdx, optIdx)}
                                                    className="text-primary-800"
                                                />
                                                <span className="text-xs font-medium w-4">{opt.label}.</span>
                                                <input
                                                    type="text"
                                                    value={opt.text}
                                                    onChange={(e) => updateMCQOption(qIdx, optIdx, e.target.value)}
                                                    placeholder={`Đáp án ${opt.label}`}
                                                    className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                                    required
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex items-center gap-2 mt-3">
                                        <label className="block text-xs text-gray-500 mb-1">Mức độ nhận thức</label>
                                        <select
                                            value={q.cognitive_level}
                                            onChange={(e) => updateCustomQuestion('MCQ', qIdx, 'cognitive_level', e.target.value)}
                                            className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                        >
                                            <option value={1}>Biết</option>
                                            <option value={2}>Hiểu</option>
                                            <option value={3}>Vận dụng</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <div className="flex items-center justify-between mb-3 mt-6">
                            <h3 className="text-sm font-semibold text-gray-900">PHẦN II. CÂU HỎI TRẮC NGHIỆM ĐÚNG SAI</h3>
                            <div className="flex gap-2">
                                <Button type="button" size="sm" variant="outline" onClick={() => addRule('GROUP')}>
                                    + Quy tắc từ gói
                                </Button>
                                <Button type="button" size="sm" variant="secondary" onClick={() => addCustomQuestion('GROUP')}>
                                    + Câu hỏi riêng
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-3">
                            {formData.groupRules.map((rule, idx) => (
                                <div key={idx} className="bg-gray-50 p-4 rounded border border-gray-100 relative group">
                                    {formData.groupRules.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeRule('GROUP', idx)}
                                            className="absolute -top-2 -right-2 bg-white border border-red-200 text-red-600 rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                                        >
                                            ×
                                        </button>
                                    )}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">Gói câu hỏi</label>
                                            <select
                                                value={rule.pool_id}
                                                onChange={(e) => updateRule('GROUP', idx, 'pool_id', e.target.value)}
                                                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                                required
                                            >
                                                <option value="">-- Chọn gói --</option>
                                                {pools.map(p => (
                                                    <option key={p.id} value={p.id}>{p.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">Mức độ</label>
                                            <select
                                                value={rule.cognitive_level}
                                                onChange={(e) => updateRule('GROUP', idx, 'cognitive_level', e.target.value)}
                                                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                            >
                                                <option value={1}>Biết</option>
                                                <option value={2}>Hiểu</option>
                                                <option value={3}>Vận dụng</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">Số câu</label>
                                            <input
                                                type="number"
                                                value={rule.count}
                                                onChange={(e) => updateRule('GROUP', idx, 'count', e.target.value)}
                                                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                                min="1"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Custom GROUP questions (existing + new) */}
                        {formData.customGROUP.map((q, qIdx) => (
                            <div key={qIdx} className="mt-3 bg-emerald-50 p-4 rounded border border-emerald-200 relative group">
                                <button
                                    type="button"
                                    onClick={() => removeCustomQuestion('GROUP', qIdx)}
                                    className="absolute -top-2 -right-2 bg-white border border-red-200 text-red-600 rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                                >
                                    ×
                                </button>
                                <p className="text-xs font-semibold text-emerald-700 mb-2">Câu Đúng/Sai riêng #{qIdx + 1}{q._existingId ? ' (đã lưu)' : ' (mới)'}</p>
                                <div className="space-y-2">
                                    <textarea
                                        value={q.content}
                                        onChange={(e) => updateCustomQuestion('GROUP', qIdx, 'content', e.target.value)}
                                        placeholder="Nội dung câu hỏi nhóm..."
                                        className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                        rows={2}
                                        required
                                    />
                                    <div className="space-y-1">
                                        {q.data.sub_questions.map((sub, subIdx) => (
                                            <div key={subIdx} className="flex items-center gap-2">
                                                <span className="text-xs font-medium w-4">{sub.label}.</span>
                                                <input
                                                    type="text"
                                                    value={sub.text}
                                                    onChange={(e) => updateGroupSub(qIdx, subIdx, 'text', e.target.value)}
                                                    placeholder={`Phát biểu ${sub.label}`}
                                                    className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => updateGroupSub(qIdx, subIdx, 'is_correct', !sub.is_correct)}
                                                    className={`px-2 py-1 text-xs rounded font-medium min-w-[32px] ${sub.is_correct ? 'bg-green-100 text-green-800 border border-green-300' : 'bg-red-100 text-red-800 border border-red-300'}`}
                                                >
                                                    {sub.is_correct ? 'Đ' : 'S'}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex items-center gap-2 mt-3">
                                        <label className="block text-xs text-gray-500 mb-1">Mức độ nhận thức</label>
                                    <select
                                        value={q.cognitive_level}
                                        onChange={(e) => updateCustomQuestion('GROUP', qIdx, 'cognitive_level', e.target.value)}
                                        className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                    >
                                        <option value={1}>Biết</option>
                                        <option value={2}>Hiểu</option>
                                        <option value={3}>Vận dụng</option>
                                    </select>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <div className="flex items-center justify-between mb-3 mt-6">
                            <h3 className="text-sm font-semibold text-gray-900">PHẦN III. CÂU HỎI TRẢ LỜI NGẮN (tùy chọn)</h3>
                            <div className="flex gap-2">
                                <Button type="button" size="sm" variant="outline" onClick={() => addRule('SHORT_ANSWER')}>
                                    + Quy tắc từ gói
                                </Button>
                                <Button type="button" size="sm" variant="secondary" onClick={() => addCustomQuestion('SHORT_ANSWER')}>
                                    + Câu hỏi riêng
                                </Button>
                            </div>
                        </div>

                        {formData.shortAnswerRules.length === 0 && formData.customSHORT_ANSWER.length === 0 ? (
                            <p className="text-xs text-gray-500 italic">Chưa có quy tắc nào. Nhấn "Quy tắc từ gói" hoặc "Câu hỏi riêng" để thêm phần III.</p>
                        ) : (
                            <div className="space-y-3">
                                {formData.shortAnswerRules.map((rule, idx) => (
                                    <div key={idx} className="bg-amber-50 p-4 rounded border border-amber-100 relative group">
                                        <button
                                            type="button"
                                            onClick={() => removeRule('SHORT_ANSWER', idx)}
                                            className="absolute -top-2 -right-2 bg-white border border-red-200 text-red-600 rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                                        >
                                            ×
                                        </button>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div>
                                                <label className="block text-xs text-gray-500 mb-1">Gói câu hỏi</label>
                                                <select
                                                    value={rule.pool_id}
                                                    onChange={(e) => updateRule('SHORT_ANSWER', idx, 'pool_id', e.target.value)}
                                                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                                    required
                                                >
                                                    <option value="">-- Chọn gói --</option>
                                                    {pools.map(p => (
                                                        <option key={p.id} value={p.id}>{p.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-500 mb-1">Mức độ</label>
                                                <select
                                                    value={rule.cognitive_level}
                                                    onChange={(e) => updateRule('SHORT_ANSWER', idx, 'cognitive_level', e.target.value)}
                                                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                                >
                                                    <option value={1}>Biết</option>
                                                    <option value={2}>Hiểu</option>
                                                    <option value={3}>Vận dụng</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-500 mb-1">Số câu</label>
                                                <input
                                                    type="number"
                                                    value={rule.count}
                                                    onChange={(e) => updateRule('SHORT_ANSWER', idx, 'count', e.target.value)}
                                                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                                    min="1"
                                                    required
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Custom SHORT_ANSWER questions (existing + new) */}
                        {formData.customSHORT_ANSWER.map((q, qIdx) => (
                            <div key={qIdx} className="mt-3 bg-amber-50 p-4 rounded border border-amber-200 relative group">
                                <button
                                    type="button"
                                    onClick={() => removeCustomQuestion('SHORT_ANSWER', qIdx)}
                                    className="absolute -top-2 -right-2 bg-white border border-red-200 text-red-600 rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                                >
                                    ×
                                </button>
                                <p className="text-xs font-semibold text-amber-700 mb-2">Câu trả lời ngắn riêng #{qIdx + 1}{q._existingId ? ' (đã lưu)' : ' (mới)'}</p>
                                <div className="space-y-2">
                                    <textarea
                                        value={q.content}
                                        onChange={(e) => updateCustomQuestion('SHORT_ANSWER', qIdx, 'content', e.target.value)}
                                        placeholder="Nội dung câu hỏi..."
                                        className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                        rows={2}
                                        required
                                    />
                                    <textarea
                                        value={q.data.sample_answer || ''}
                                        onChange={(e) => {
                                            const newCustom = [...formData.customSHORT_ANSWER];
                                            newCustom[qIdx] = { ...newCustom[qIdx], data: { ...newCustom[qIdx].data, sample_answer: e.target.value } };
                                            setFormData(prev => ({ ...prev, customSHORT_ANSWER: newCustom }));
                                        }}
                                        placeholder="Đáp án mẫu (tùy chọn - dùng để tham khảo khi chấm)..."
                                        className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                        rows={2}
                                    />
                                    <div className="flex items-center gap-2">
                                        <label className="block text-xs text-gray-500 mb-1">Mức độ nhận thức</label>
                                    <select
                                        value={q.cognitive_level}
                                        onChange={(e) => updateCustomQuestion('SHORT_ANSWER', qIdx, 'cognitive_level', e.target.value)}
                                        className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-800"
                                    >
                                        <option value={1}>Biết</option>
                                        <option value={2}>Hiểu</option>
                                        <option value={3}>Vận dụng</option>
                                    </select>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <p className="text-xs text-gray-500 mt-2">
                            * Phần III không tính điểm tự động. Giáo viên sẽ xem bài làm và chỉnh điểm thủ công.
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
                        <Button type="submit">
                            {editingMatrix ? 'Cập nhật' : 'Tạo mới'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
