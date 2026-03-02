import adminApi from './adminApi';

export const questionService = {
    // Get questions by pool
    async getByPool(poolId, { questionType = null, cognitiveLevel = null, page = 1, limit = 10 } = {}) {
        const params = { poolId, page, limit };
        if (questionType) params.questionType = questionType;
        if (cognitiveLevel) params.cognitiveLevel = cognitiveLevel;

        const response = await adminApi.get('/questions', { params });
        return response.data;
    },

    // Get one question
    async getOne(id) {
        const response = await adminApi.get(`/questions/${id}`);
        return response.data;
    },

    // Upload images for a question
    async uploadImages(files) {
        const formData = new FormData();
        files.forEach((file) => {
            formData.append('images', file);
        });

        const response = await adminApi.post('/questions/upload-image', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data.urls; // returns array of uploaded URLs
    },

    // Create question
    async create(data) {
        const response = await adminApi.post('/questions', data);
        return response.data;
    },

    // Update question
    async update(id, data) {
        const response = await adminApi.patch(`/questions/${id}`, data);
        return response.data;
    },

    // Delete question
    async delete(id) {
        await adminApi.delete(`/questions/${id}`);
    },

    // Import questions from Excel
    async importQuestions(poolId, file) {
        const formData = new FormData();
        formData.append('file', file);

        const response = await adminApi.post(
            `/questions/import?poolId=${poolId}`,
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            }
        );
        return response.data;
    },

    // Download import template
    async downloadTemplate() {
        const response = await adminApi.get('/questions/import-template', {
            responseType: 'blob',
        });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'mau_import_cau_hoi.xlsx');
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
    },
};
