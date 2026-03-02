import { useState, useEffect } from 'react';
import { useExam } from '../../context/ExamContext';
import QuestionImages from '../common/QuestionImages';

// Short answer question component (Part III)
export default function QuestionShortAnswer({ question, questionNumber }) {
    const { answers, setShortAnswer } = useExam();

    // Find current answer
    const existingAnswer = (answers.short_answers || []).find(
        a => a.question_id === question.question_id
    );
    const [text, setText] = useState(existingAnswer?.answer_text || '');

    // Sync from context when switching questions
    useEffect(() => {
        const found = (answers.short_answers || []).find(
            a => a.question_id === question.question_id
        );
        setText(found?.answer_text || '');
    }, [question.question_id]); // eslint-disable-line react-hooks/exhaustive-deps

    // Debounce save to context
    useEffect(() => {
        const timer = setTimeout(() => {
            setShortAnswer(question.question_id, text);
        }, 500);
        return () => clearTimeout(timer);
    }, [text]); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div className="bg-white border border-gray-300 rounded-md">
            {/* Question header */}
            <div className="border-b border-gray-200 px-6 py-3 bg-gray-50">
                <span className="inline-block text-sm font-semibold text-gray-800">
                    Câu {questionNumber}
                </span>
                <span className="ml-2 text-xs text-gray-500">(Trả lời ngắn)</span>
            </div>

            {/* Question content */}
            <div className="px-6 py-5">
                <p className="text-base text-gray-900 leading-relaxed mb-5">
                    {question.content}
                </p>

                <QuestionImages images={question.images} />

                {/* Text area for answer */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Bài làm của bạn:
                    </label>
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        rows={6}
                        className="w-full border border-gray-300 rounded-md px-4 py-3 text-base text-gray-900 
                            focus:outline-none focus:ring-2 focus:ring-primary-800 focus:border-primary-800
                            resize-y placeholder-gray-400"
                        placeholder="Nhập câu trả lời của bạn tại đây..."
                    />
                    <div className="mt-1 text-xs text-gray-400 text-right">
                        {text.length > 0 ? `${text.length} ký tự` : ''}
                    </div>
                </div>
            </div>
        </div>
    );
}
