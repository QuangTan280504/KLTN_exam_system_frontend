/**
 * Service gọi API quản lý lớp học cho Tổ trưởng bộ môn (HOD)
 * Bao gồm CRUD lớp học + gán giáo viên
 */
import adminApi from './adminApi';

export const classService = {
    /** Lấy danh sách tất cả lớp học */
    async getAll() {
        const response = await adminApi.get('/classes');
        return response.data;
    },

    /** Lấy chi tiết một lớp học */
    async getById(id) {
        const response = await adminApi.get(`/classes/${id}`);
        return response.data;
    },

    /** Tạo lớp học mới */
    async create(data) {
        const response = await adminApi.post('/classes', data);
        return response.data;
    },

    /** Cập nhật thông tin lớp học */
    async update(id, data) {
        const response = await adminApi.patch(`/classes/${id}`, data);
        return response.data;
    },

    /** Xóa lớp học */
    async delete(id) {
        const response = await adminApi.delete(`/classes/${id}`);
        return response.data;
    },

    /** Lấy danh sách lớp được phân công cho người đang đăng nhập (GV/HOD/Admin) */
    async getMyClasses() {
        const response = await adminApi.get('/classes/my-classes');
        return response.data;
    },

    /** Gán danh sách giáo viên vào lớp */
    async assignLecturers(classId, lecturerIds) {
        const response = await adminApi.post(`/classes/${classId}/assign-lecturers`, {
            lecturerIds,
        });
        return response.data;
    },

    /** Gỡ giáo viên khỏi lớp */
    async removeLecturer(classId, lecturerId) {
        const response = await adminApi.delete(`/classes/${classId}/lecturers/${lecturerId}`);
        return response.data;
    },

    /** Tải mẫu file Excel import lớp học */
    async downloadTemplate() {
        const response = await adminApi.get('/classes/import-template', {
            responseType: 'blob',
        });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'mau_import_lop_hoc.xlsx');
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
    },

    /** Import lớp học từ file Excel */
    async importExcel(file) {
        const formData = new FormData();
        formData.append('file', file);
        const response = await adminApi.post('/classes/import-excel', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },
};
