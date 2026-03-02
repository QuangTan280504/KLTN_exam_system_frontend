const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function QuestionImages({ images = [] }) {
    if (!images || images.length === 0) return null;

    const getFullUrl = (url) => {
        if (url.startsWith('http')) return url;
        return `${API_URL}${url}`;
    };

    return (
        <div className="flex flex-wrap gap-3 my-3">
            {images.map((url, index) => (
                <a
                    key={index}
                    href={getFullUrl(url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                >
                    <img
                        src={getFullUrl(url)}
                        alt={`Hình ${index + 1}`}
                        className="max-w-md max-h-64 rounded border border-gray-200 hover:border-primary-500 transition-colors cursor-pointer"
                    />
                </a>
            ))}
        </div>
    );
}
