/**
 * Component tái sử dụng: Tải mẫu Excel + Import từ Excel
 * Props:
 *   - onDownloadTemplate: () => Promise  – hàm tải mẫu
 *   - onImportExcel: (file) => Promise   – hàm import file
 *   - onSuccess: () => void              – callback sau khi import thành công
 *   - label: string (optional)           – nhãn hiển thị, mặc định "Import Excel"
 */
import { useState, useRef } from 'react';

const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);

const UploadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
    </svg>
);

const SpinnerIcon = () => (
    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
    </svg>
);

export default function ImportExcelButton({
    onDownloadTemplate,
    onImportExcel,
    onSuccess,
    label = 'Import Excel',
}) {
    const [importing, setImporting] = useState(false);
    const [result, setResult] = useState(null);
    const fileRef = useRef(null);

    const handleDownload = async () => {
        try {
            await onDownloadTemplate();
        } catch {
            alert('Không thể tải mẫu. Vui lòng thử lại.');
        }
    };

    // Normalize import result to ensure { message, errors[] } format
    const normalizeResult = (res) => {
        if (res.message) return res;
        // Question import returns { mcq: {total,success,failed}, group: {...}, shortAnswer: {...} }
        const parts = [];
        const types = { mcq: 'Trắc nghiệm', group: 'Nhóm', shortAnswer: 'Tự luận' };
        let totalAll = 0, successAll = 0;
        for (const [key, label] of Object.entries(types)) {
            if (res[key] && res[key].total > 0) {
                parts.push(`${label}: ${res[key].success}/${res[key].total}`);
                totalAll += res[key].total;
                successAll += res[key].success;
            }
        }
        return {
            message: totalAll > 0
                ? `Import hoàn tất: ${successAll}/${totalAll} câu hỏi thành công (${parts.join(', ')})`
                : 'Import hoàn tất',
            errors: res.errors || [],
        };
    };

    const handleFileChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImporting(true);
        setResult(null);
        try {
            const res = await onImportExcel(file);
            setResult(normalizeResult(res));
            if (onSuccess) onSuccess();
        } catch (err) {
            const data = err?.response?.data;
            const msg = data?.message || err.message || 'Import thất bại';
            const errors = data?.errors || [];
            setResult({ message: msg, success: 0, failed: 0, errors });
        } finally {
            setImporting(false);
            if (fileRef.current) fileRef.current.value = '';
        }
    };

    const btnBase = "px-4 py-2 text-base font-medium rounded-md border transition-colors duration-150 inline-flex items-center justify-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-offset-1";

    return (
        <>
            <div className="inline-flex items-center gap-2">
                {/* Tải mẫu */}
                <button
                    type="button"
                    onClick={handleDownload}
                    className={`${btnBase} bg-gray-100 hover:bg-gray-200 text-gray-700 border-gray-300`}
                    title="Tải mẫu file Excel"
                >
                    <DownloadIcon /> Tải mẫu
                </button>

                {/* Import */}
                <label
                    className={`${btnBase} cursor-pointer ${
                        importing
                            ? 'bg-gray-200 text-gray-400 cursor-wait'
                            : 'bg-green-50 hover:bg-green-100 text-green-700 border-green-300'
                    }`}
                    title={label}
                >
                    {importing ? <><SpinnerIcon /> Đang import...</> : <><UploadIcon /> {label}</>}
                    <input
                        ref={fileRef}
                        type="file"
                        accept=".xlsx,.xls"
                        className="hidden"
                        onChange={handleFileChange}
                        disabled={importing}
                    />
                </label>
            </div>

            {/* Modal kết quả */}
            {result && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setResult(null)}>
                    <div
                        className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className={`px-5 py-3 flex items-center justify-between ${result.errors?.length > 0 ? 'bg-red-50' : 'bg-green-50'}`}>
                            <h3 className={`font-semibold ${result.errors?.length > 0 ? 'text-red-800' : 'text-green-800'}`}>
                                Kết quả Import
                            </h3>
                            <button
                                onClick={() => setResult(null)}
                                className="text-gray-400 hover:text-gray-600 text-xl leading-none"
                            >
                                ×
                            </button>
                        </div>

                        {/* Body */}
                        <div className="px-5 py-4 space-y-2 text-sm">
                            <p className="font-medium text-gray-900">{result.message}</p>
                            {result.defaultPassword && (
                                <p className="text-gray-700">
                                    Mật khẩu mặc định: <span className="font-semibold text-primary-800">{result.defaultPassword}</span>
                                </p>
                            )}
                            {result.errors?.length > 0 && (
                                <div className="mt-2">
                                    <p className="text-red-600 font-medium mb-1">{result.errors.length} lỗi:</p>
                                    <ul className="text-red-600 text-xs list-disc list-inside max-h-40 overflow-y-auto bg-red-50 rounded p-2">
                                        {result.errors.map((err, i) => (
                                            <li key={i}>{typeof err === 'string' ? err : err.error || JSON.stringify(err)}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="px-5 py-3 bg-gray-50 flex justify-end">
                            <button
                                onClick={() => setResult(null)}
                                className="px-4 py-2 text-sm font-medium bg-primary-800 text-white rounded-md hover:bg-primary-900 transition-colors"
                            >
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
