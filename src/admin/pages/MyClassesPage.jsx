/**
 * Trang xem danh sách lớp mà giáo viên phụ trách
 */
import { useState, useEffect } from 'react';
import { classService } from '../services/classService';
import Table from '../components/common/Table';

export default function MyClassesPage() {
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadClasses();
    }, []);

    const loadClasses = async () => {
        try {
            setLoading(true);
            const data = await classService.getMyClasses();
            setClasses(data);
        } catch (error) {
            console.error('Lỗi tải danh sách lớp:', error);
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        { header: 'Tên lớp', accessor: 'name' },
        { header: 'Khối', accessor: 'grade', render: (row) => row.grade || '-' },
        { header: 'Mô tả', accessor: 'description', render: (row) => row.description || '-' },
        {
            header: 'Giáo viên phụ trách',
            accessor: 'lecturers',
            render: (row) =>
                row.lecturers?.length > 0
                    ? row.lecturers.map((l) => l.fullName).join(', ')
                    : '-',
        },
        {
            header: 'Ngày tạo',
            accessor: 'createdAt',
            render: (row) => new Date(row.createdAt).toLocaleDateString('vi-VN'),
        },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold text-gray-900">Lớp phụ trách</h1>
                <p className="text-sm text-gray-600 mt-1">
                    Danh sách các lớp học bạn được phân công phụ trách
                </p>
            </div>

            <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-gray-500">Đang tải...</div>
                ) : (
                    <Table
                        columns={columns}
                        data={classes}
                        emptyMessage="Bạn chưa được phân công lớp nào"
                    />
                )}
            </div>
        </div>
    );
}
