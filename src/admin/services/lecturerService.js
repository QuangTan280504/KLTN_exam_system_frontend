import adminApi from './adminApi';

export const lecturerService = {
    // Get all lecturers
    async getAll() {
        const response = await adminApi.get('/lecturers');
        return response.data;
    },

    // Get lecturer by ID
    async getById(id) {
        const response = await adminApi.get(`/lecturers/${id}`);
        return response.data;
    },

    // Create new lecturer
    async create(data) {
        const response = await adminApi.post('/lecturers', data);
        return response.data;
    },

    // Update lecturer
    async update(id, data) {
        const response = await adminApi.patch(`/lecturers/${id}`, data);
        return response.data;
    },

    // Delete lecturer
    async delete(id) {
        const response = await adminApi.delete(`/lecturers/${id}`);
        return response.data;
    },

    // Reset lecturer password
    async resetPassword(id) {
        const response = await adminApi.post(`/lecturers/${id}/reset-password`);
        return response.data;
    },

    // Download import template
    async downloadTemplate() {
        const response = await adminApi.get('/lecturers/import-template', {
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

    // Import lecturers from Excel
    async importExcel(file) {
        const formData = new FormData();
        formData.append('file', file);
        const response = await adminApi.post('/lecturers/import-excel', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },
};
