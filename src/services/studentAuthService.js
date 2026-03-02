/**
 * Service xác thực học sinh
 * Đăng nhập bằng username/password, đổi mật khẩu, xem ca thi
 */
import api from './api';

/** Helper: lấy header auth từ studentToken */
const authHeader = (token) => ({
    headers: { Authorization: `Bearer ${token || localStorage.getItem('studentToken')}` },
});

const studentAuthService = {
    /** Đăng nhập bằng username + password */
    async login(username, password) {
        const response = await api.post('/student-auth/login', { username, password });
        return response;
    },

    /** Đổi mật khẩu lần đầu (bắt buộc) */
    async forceChangePassword(token, newPassword) {
        const response = await api.post(
            '/student-auth/force-change-password',
            { newPassword },
            authHeader(token),
        );
        return response;
    },

    /** Đổi mật khẩu (cần mật khẩu cũ) */
    async changePassword(token, oldPassword, newPassword) {
        const response = await api.post(
            '/student-auth/change-password',
            { oldPassword, newPassword },
            authHeader(token),
        );
        return response;
    },

    /** Lấy profile học sinh */
    async getProfile(token) {
        const response = await api.get('/student-auth/profile', authHeader(token));
        return response;
    },

    /** Lấy danh sách ca thi của học sinh */
    async getMyExams() {
        const response = await api.get('/student-auth/my-exams', authHeader());
        return response;
    },

    /** Bắt đầu làm bài thi (qua JWT, trả về thông tin student_exam) */
    async startExam(studentExamId) {
        const response = await api.post(`/student-auth/exams/${studentExamId}/start`, {}, authHeader());
        return response;
    },
};

export default studentAuthService;
