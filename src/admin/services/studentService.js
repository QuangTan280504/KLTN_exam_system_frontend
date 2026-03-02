/**
 * Service gọi API quản lý tài khoản Học sinh
 * Dành cho Giáo viên / HOD / Admin tạo & quản lý tài khoản HS
 */
import adminApi from './adminApi';

export const studentService = {
    /** Lấy danh sách học sinh, có thể lọc theo lớp */
    async getAll(className) {
        const params = className ? { className } : {};
        const response = await adminApi.get('/students', { params });
        return response.data;
    },

    /** Lấy chi tiết 1 học sinh */
    async getById(id) {
        const response = await adminApi.get(`/students/${id}`);
        return response.data;
    },

    /** Tạo tài khoản học sinh */
    async create(data) {
        const response = await adminApi.post('/students', data);
        return response.data;
    },

    /** Tạo nhiều tài khoản học sinh (import hàng loạt) */
    async createMany(data) {
        const response = await adminApi.post('/students/bulk', data);
        return response.data;
    },

    /** Cập nhật thông tin học sinh */
    async update(id, data) {
        const response = await adminApi.patch(`/students/${id}`, data);
        return response.data;
    },

    /** Xóa tài khoản học sinh */
    async delete(id) {
        const response = await adminApi.delete(`/students/${id}`);
        return response.data;
    },

    /** Reset mật khẩu học sinh về mặc định (123456789) */
    async resetPassword(id) {
        const response = await adminApi.post(`/students/${id}/reset-password`);
        return response.data;
    },

    /** Tải mẫu file Excel import học sinh */
    async downloadTemplate() {
        const response = await adminApi.get('/students/import-template', {
            responseType: 'blob',
        });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'mau_import_hoc_sinh.xlsx');
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
    },

    /** Import học sinh từ file Excel */
    async importExcel(file) {
        const formData = new FormData();
        formData.append('file', file);
        const response = await adminApi.post('/students/import-excel', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },
};
