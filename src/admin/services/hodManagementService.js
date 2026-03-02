/**
 * Service gọi API quản lý Tổ trưởng bộ môn (HOD) dành cho Admin
 * Bao gồm: CRUD tài khoản HOD, reset mật khẩu
 */
import adminApi from './adminApi';

export const hodManagementService = {
    /** Lấy danh sách tất cả Tổ trưởng bộ môn */
    async getAll() {
        const response = await adminApi.get('/hod/list');
        return response.data;
    },

    /** Lấy chi tiết một Tổ trưởng bộ môn */
    async getById(id) {
        const response = await adminApi.get(`/hod/${id}`);
        return response.data;
    },

    /** Tạo tài khoản Tổ trưởng bộ môn mới */
    async create(data) {
        const response = await adminApi.post('/hod/create', data);
        return response.data;
    },

    /** Cập nhật thông tin Tổ trưởng bộ môn */
    async update(id, data) {
        const response = await adminApi.patch(`/hod/${id}`, data);
        return response.data;
    },

    /** Xóa tài khoản Tổ trưởng bộ môn */
    async delete(id) {
        const response = await adminApi.delete(`/hod/${id}`);
        return response.data;
    },

    /** Reset mật khẩu Tổ trưởng bộ môn về mặc định */
    async resetPassword(id) {
        const response = await adminApi.post(`/hod/${id}/reset-password`);
        return response.data;
    },
};
