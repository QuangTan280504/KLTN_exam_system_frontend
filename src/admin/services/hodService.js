/**
 * Service gọi API dành cho Tổ trưởng bộ môn (HOD)
 * Bao gồm: quản lý giáo viên, thống kê
 */
import adminApi from './adminApi';

export const hodService = {
    /* ============================
     * Quản lý giáo viên bởi HOD
     * ============================ */

    /** Lấy danh sách giáo viên */
    async getLecturers() {
        const response = await adminApi.get('/hod/lecturers');
        return response.data;
    },

    /** Tạo tài khoản giáo viên */
    async createLecturer(data) {
        const response = await adminApi.post('/hod/lecturers', data);
        return response.data;
    },

    /** Cập nhật thông tin giáo viên */
    async updateLecturer(id, data) {
        const response = await adminApi.patch(`/hod/lecturers/${id}`, data);
        return response.data;
    },

    /** Xóa tài khoản giáo viên */
    async deleteLecturer(id) {
        const response = await adminApi.delete(`/hod/lecturers/${id}`);
        return response.data;
    },

    /** Reset mật khẩu giáo viên */
    async resetLecturerPassword(id) {
        const response = await adminApi.post(`/hod/lecturers/${id}/reset-password`);
        return response.data;
    },

    /** Tải mẫu file Excel import giáo viên */
    async downloadLecturerTemplate() {
        const response = await adminApi.get('/hod/lecturers/import-template', {
            responseType: 'blob',
        });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'mau_import_giang_vien.xlsx');
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
    },

    /** Import giáo viên từ file Excel */
    async importLecturerExcel(file) {
        const formData = new FormData();
        formData.append('file', file);
        const response = await adminApi.post('/hod/lecturers/import-excel', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    /* ============================
     * Thống kê cho HOD
     * ============================ */

    /** Lấy thống kê tổng quan */
    async getDashboardStats() {
        const response = await adminApi.get('/hod/statistics/dashboard');
        return response.data;
    },

    /** Lấy thống kê giáo viên - lớp */
    async getLecturerClassStats() {
        const response = await adminApi.get('/hod/statistics/lecturer-classes');
        return response.data;
    },

    /** Lấy thống kê ca thi */
    async getExamSessionStats() {
        const response = await adminApi.get('/hod/statistics/exam-sessions');
        return response.data;
    },

    /** Lấy dữ liệu biểu đồ điểm */
    async getScoreChartData() {
        const response = await adminApi.get('/hod/statistics/score-chart');
        return response.data;
    },
};
