import { useState, useEffect } from 'react';
import Button from '../../../components/common/Button';
import ImageUploader from './ImageUploader';

export default function ShortAnswerForm({ initialData, onSubmit, onCancel }) {
    const [formData, setFormData] = useState({
        content: '',
        cognitiveLevel: 1,
        images: [],
        sampleAnswer: '',
    });

    // Initialize data for editing
    useEffect(() => {
        if (initialData) {
            setFormData({
                content: initialData.content,
                cognitiveLevel: initialData.cognitiveLevel,
                images: initialData.images || [],
                sampleAnswer: initialData.data?.sample_answer || '',
            });
        }
    }, [initialData]);

    const handleSubmit = (e) => {
        e.preventDefault();

        const data = {
            questionType: 'SHORT_ANSWER',
            content: formData.content,
            cognitiveLevel: parseInt(formData.cognitiveLevel),
            images: formData.images,
            data: {
                ...(formData.sampleAnswer ? { sample_answer: formData.sampleAnswer } : {}),
            },
        };

        onSubmit(data);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nội dung câu hỏi <span className="text-red-600">*</span>
                </label>
                <textarea
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    placeholder="Nhập nội dung câu hỏi..."
                    rows={3}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-800"
                />
            </div>

            <ImageUploader
                images={formData.images}
                onChange={(images) => setFormData({ ...formData, images })}
            />

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mức độ nhận thức <span className="text-red-600">*</span>
                </label>
                <select
                    value={formData.cognitiveLevel}
                    onChange={(e) => setFormData({ ...formData, cognitiveLevel: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-800"
                >
                    <option value={1}>1 - Biết</option>
                    <option value={2}>2 - Hiểu</option>
                    <option value={3}>3 - Vận dụng</option>
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Đáp án mẫu (tùy chọn)
                </label>
                <textarea
                    value={formData.sampleAnswer}
                    onChange={(e) => setFormData({ ...formData, sampleAnswer: e.target.value })}
                    placeholder="Nhập đáp án mẫu để tham khảo khi chấm bài..."
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-800"
                />
                <p className="text-xs text-gray-500 mt-1">
                    Đáp án mẫu giúp giáo viên tham khảo khi chấm phần III. Không hiển thị cho thí sinh.
                </p>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <Button type="button" variant="outline" onClick={onCancel}>
                    Hủy
                </Button>
                <Button type="submit">
                    {initialData ? 'Cập nhật' : 'Tạo câu hỏi'}
                </Button>
            </div>
        </form>
    );
}
