import axios from 'axios';

const adminApi = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
});

// Add JWT token to requests
adminApi.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('admin_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Handle 401 errors (token hết hạn)
// Chỉ redirect khi request đã gửi kèm token (nghĩa là token hết hạn/không hợp lệ)
// Không redirect nếu request không có token (ví dụ: login sai, hoặc API công khai)
adminApi.interceptors.response.use(
    (response) => response,
    (error) => {
        const hadToken = error.config?.headers?.Authorization;
        if (error.response?.status === 401 && hadToken) {
            localStorage.removeItem('admin_token');
            localStorage.removeItem('admin_user');
            window.location.href = '/admin/login';
        }
        return Promise.reject(error);
    }
);

export default adminApi;
