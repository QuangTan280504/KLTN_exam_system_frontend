import { useState } from 'react';
import { questionService } from '../../services/questionService';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function ImageUploader({ images = [], onChange }) {
    const [uploading, setUploading] = useState(false);

    const handleFileChange = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        try {
            setUploading(true);
            const urls = await questionService.uploadImages(files);
            onChange([...images, ...urls]);
        } catch (error) {
            alert('Lỗi upload ảnh: ' + (error.response?.data?.message || error.message));
        } finally {
            setUploading(false);
            e.target.value = null;
        }
    };

    const handleRemove = (index) => {
        const newImages = images.filter((_, i) => i !== index);
        onChange(newImages);
    };

    const getFullUrl = (url) => {
        if (url.startsWith('http')) return url;
        return `${API_URL}${url}`;
    };

    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
                Hình ảnh đính kèm
            </label>

            {/* Image previews */}
            {images.length > 0 && (
                <div className="flex flex-wrap gap-3 mb-3">
                    {images.map((url, index) => (
                        <div key={index} className="relative group">
                            <img
                                src={getFullUrl(url)}
                                alt={`Ảnh ${index + 1}`}
                                className="w-28 h-28 object-cover rounded border border-gray-300"
                            />
                            <button
                                type="button"
                                onClick={() => handleRemove(index)}
                                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs 
                                    flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity
                                    hover:bg-red-600"
                                title="Xóa ảnh"
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Upload button */}
            <label className={`
                inline-flex items-center gap-2 px-4 py-2 border border-dashed border-gray-400 
                rounded cursor-pointer text-sm text-gray-600 hover:border-primary-600 hover:text-primary-700
                transition-colors
                ${uploading ? 'opacity-50 cursor-not-allowed' : ''}
            `}>
                {uploading ? (
                    <>
                        <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Đang tải lên...
                    </>
                ) : (
                    <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Thêm hình ảnh
                    </>
                )}
                <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileChange}
                    disabled={uploading}
                    className="hidden"
                />
            </label>
            <p className="text-xs text-gray-500 mt-1">
                Hỗ trợ JPG, PNG, GIF, WebP. Tối đa 5MB mỗi ảnh, tối đa 5 ảnh.
            </p>
        </div>
    );
}
