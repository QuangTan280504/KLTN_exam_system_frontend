/**
 * Trang tiện ích: Upload hình ảnh câu hỏi → lấy URL để dùng trong Excel import
 */
import { useState } from 'react';
import { questionService } from '../services/questionService';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function UploadImagesPage() {
    const [uploadedImages, setUploadedImages] = useState([]); // [{ url, name }]
    const [uploading, setUploading] = useState(false);
    const [copiedIndex, setCopiedIndex] = useState(null);

    const getFullUrl = (url) => {
        if (url.startsWith('http')) return url;
        return `${API_URL}${url}`;
    };

    const handleFileChange = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        try {
            setUploading(true);
            const urls = await questionService.uploadImages(files);
            const newImages = urls.map((url, i) => ({
                url,
                name: files[i]?.name || `image_${Date.now()}`,
            }));
            setUploadedImages((prev) => [...prev, ...newImages]);
        } catch (error) {
            alert('Lỗi upload ảnh: ' + (error.response?.data?.message || error.message));
        } finally {
            setUploading(false);
            e.target.value = null;
        }
    };

    const handleCopyUrl = async (url, index) => {
        try {
            await navigator.clipboard.writeText(url);
            setCopiedIndex(index);
            setTimeout(() => setCopiedIndex(null), 2000);
        } catch {
            // Fallback
            const textarea = document.createElement('textarea');
            textarea.value = url;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            setCopiedIndex(index);
            setTimeout(() => setCopiedIndex(null), 2000);
        }
    };

    const handleCopyAll = async () => {
        const allUrls = uploadedImages.map((img) => img.url).join(', ');
        try {
            await navigator.clipboard.writeText(allUrls);
            setCopiedIndex('all');
            setTimeout(() => setCopiedIndex(null), 2000);
        } catch {
            const textarea = document.createElement('textarea');
            textarea.value = allUrls;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            setCopiedIndex('all');
            setTimeout(() => setCopiedIndex(null), 2000);
        }
    };

    const handleRemove = (index) => {
        setUploadedImages((prev) => prev.filter((_, i) => i !== index));
    };

    const handleClearAll = () => {
        setUploadedImages([]);
    };

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Upload hình ảnh</h1>
            <p className="text-gray-500 mb-6">
                Tải ảnh lên để lấy URL, sau đó dán vào cột "Hình ảnh" trong file Excel import câu hỏi.
            </p>

            {/* Upload area */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
                <label
                    className={`
                        flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer
                        transition-colors
                        ${uploading
                            ? 'border-gray-300 bg-gray-50 cursor-not-allowed'
                            : 'border-gray-400 hover:border-primary-500 hover:bg-primary-50'
                        }
                    `}
                >
                    {uploading ? (
                        <div className="flex flex-col items-center text-gray-500">
                            <svg className="animate-spin h-8 w-8 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span className="text-sm">Đang tải lên...</span>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center text-gray-500">
                            <svg className="w-10 h-10 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span className="text-sm font-medium">Nhấn để chọn ảnh hoặc kéo thả vào đây</span>
                            <span className="text-xs text-gray-400 mt-1">JPG, PNG, GIF, WEBP — tối đa 5MB/ảnh, tối đa 5 ảnh/lần</span>
                        </div>
                    )}
                    <input
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/gif,image/webp"
                        onChange={handleFileChange}
                        disabled={uploading}
                        className="hidden"
                    />
                </label>
            </div>

            {/* Uploaded images list */}
            {uploadedImages.length > 0 && (
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-gray-700">
                            Ảnh đã tải ({uploadedImages.length})
                        </h2>
                        <div className="flex gap-2">
                            <button
                                onClick={handleCopyAll}
                                className="px-3 py-1.5 text-sm bg-primary-600 text-white rounded hover:bg-primary-700 transition-colors"
                            >
                                {copiedIndex === 'all' ? '✓ Đã copy tất cả' : 'Copy tất cả URL'}
                            </button>
                            <button
                                onClick={handleClearAll}
                                className="px-3 py-1.5 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors"
                            >
                                Xóa tất cả
                            </button>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {uploadedImages.map((img, index) => (
                            <div
                                key={index}
                                className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg border border-gray-100"
                            >
                                {/* Preview */}
                                <img
                                    src={getFullUrl(img.url)}
                                    alt={img.name}
                                    className="w-20 h-20 object-cover rounded border border-gray-200 flex-shrink-0"
                                />

                                {/* Info + URL */}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-700 truncate mb-1">
                                        {img.name}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <code className="flex-1 text-xs bg-white px-2 py-1.5 rounded border border-gray-200 text-gray-600 truncate select-all">
                                            {img.url}
                                        </code>
                                        <button
                                            onClick={() => handleCopyUrl(img.url, index)}
                                            className={`flex-shrink-0 px-3 py-1.5 text-xs rounded transition-colors ${
                                                copiedIndex === index
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                                            }`}
                                        >
                                            {copiedIndex === index ? '✓ Copied' : 'Copy'}
                                        </button>
                                    </div>
                                </div>

                                {/* Remove */}
                                <button
                                    onClick={() => handleRemove(index)}
                                    className="flex-shrink-0 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                                    title="Xóa"
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Hint */}
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                        <p className="text-xs text-blue-700">
                            <strong>💡 Hướng dẫn:</strong> Copy URL ở trên và dán vào cột "Hình ảnh" trong file Excel. 
                            Nếu câu hỏi có nhiều ảnh, dán các URL cách nhau bằng dấu phẩy.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
