import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/common/Layout';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import ForceChangePasswordModal from '../admin/components/ForceChangePasswordModal';
import studentAuthService from '../services/studentAuthService';

/**
 * Trang đăng nhập cho Học sinh
 * Đăng nhập bằng tài khoản (username/password) do giáo viên cấp
 */
export default function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [studentToken, setStudentToken] = useState(null);
    const navigate = useNavigate();

    /** Đăng nhập bằng tài khoản */
    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        if (!username.trim() || !password.trim()) {
            setError('Vui lòng nhập tên đăng nhập và mật khẩu');
            return;
        }

        setLoading(true);
        try {
            const result = await studentAuthService.login(username, password);

            // Lưu token và thông tin học sinh
            localStorage.setItem('studentToken', result.access_token);
            localStorage.setItem('studentInfo', JSON.stringify(result.student));

            // Kiểm tra yêu cầu đổi mật khẩu lần đầu → hiện modal
            if (result.student.mustChangePassword) {
                setStudentToken(result.access_token);
                setShowChangePassword(true);
                return;
            }

            // Chuyển đến trang danh sách ca thi
            navigate('/exam-sessions');
        } catch (err) {
            setError(err.message || 'Tên đăng nhập hoặc mật khẩu không đúng');
        } finally {
            setLoading(false);
        }
    };

    /** Callback khi đổi MK lần đầu thành công */
    const handlePasswordChangeSuccess = () => {
        const info = JSON.parse(localStorage.getItem('studentInfo') || '{}');
        localStorage.setItem('studentInfo', JSON.stringify({ ...info, mustChangePassword: false }));
        setShowChangePassword(false);
        navigate('/exam-sessions');
    };

    return (
        <Layout>
            <div className="min-h-screen flex items-center justify-center px-4 py-8 bg-gray-100">
                <div className="w-full max-w-lg">
                    <div className="bg-white border border-gray-300 rounded-md shadow-sm">
                        {/* Header */}
                        <div className="border-b border-gray-200 px-8 py-6">
                            <h1 className="text-2xl font-semibold text-gray-900 text-center">
                                Hệ Thống Thi Trực Tuyến
                            </h1>
                        </div>

                        {/* Form */}
                        <div className="px-8 py-6">
                            <form onSubmit={handleLogin} className="space-y-4">
                                <Input
                                    label="Tên đăng nhập"
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Nhập mã học sinh hoặc tên đăng nhập"
                                    required
                                    autoFocus
                                />
                                <Input
                                    label="Mật khẩu"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Nhập mật khẩu"
                                    error={error}
                                    required
                                />
                                <Button
                                    type="submit"
                                    variant="primary"
                                    size="lg"
                                    fullWidth
                                    disabled={loading}
                                >
                                    {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                                </Button>
                            </form>
                        </div>

                        {/* Footer */}
                        <div className="px-8 py-4 bg-gray-50 border-t border-gray-200 rounded-b-md">
                            <p className="text-xs text-gray-600 text-center leading-relaxed">
                                Sử dụng tài khoản được cấp bởi giáo viên.
                                <br />
                                Mật khẩu mặc định cần đổi khi đăng nhập lần đầu.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal đổi mật khẩu lần đầu */}
            <ForceChangePasswordModal
                isOpen={showChangePassword}
                onSuccess={handlePasswordChangeSuccess}
                onChangePassword={(newPwd) => studentAuthService.forceChangePassword(studentToken, newPwd)}
            />
        </Layout>
    );
}
