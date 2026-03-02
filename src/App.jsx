import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ExamProvider } from './context/ExamContext';
import { AdminAuthProvider } from './admin/context/AdminAuthContext';

// Student Pages
import LoginPage from './pages/LoginPage';
import WaitingPage from './pages/WaitingPage';
import ExamPage from './pages/ExamPage';
import CompletionPage from './pages/CompletionPage';
import StudentExamSessionsPage from './pages/StudentExamSessionsPage';

// Admin Pages
import AdminLoginPage from './admin/pages/LoginPage';
import Dashboard from './admin/pages/Dashboard';
import SubjectsPage from './admin/pages/SubjectsPage';
import QuestionPoolsPage from './admin/pages/QuestionPoolsPage';
import QuestionsPage from './admin/pages/QuestionsPage';
import ExamMatricesPage from './admin/pages/ExamMatricesPage';
import ExamSessionsPage from './admin/pages/ExamSessionsPage';
import ExamSessionDetailPage from './admin/pages/ExamSessionDetailPage';
import ReportsPage from './admin/pages/ReportsPage';
import LecturersPage from './admin/pages/LecturersPage';
import ProfilePage from './admin/pages/ProfilePage';

// HOD Pages (Tổ trưởng bộ môn)
import HodDashboard from './admin/pages/HodDashboard';
import ClassesPage from './admin/pages/ClassesPage';
import HodLecturersPage from './admin/pages/HodLecturersPage';
import HodManagementPage from './admin/pages/HodManagementPage';
import StudentsPage from './admin/pages/StudentsPage';
import MyClassesPage from './admin/pages/MyClassesPage';
import UploadImagesPage from './admin/pages/UploadImagesPage';

import AdminLayout from './admin/components/layout/AdminLayout';
import { ProtectedRoute } from './admin/components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Student Routes */}
        {/* Student Routes */}
        <Route
          element={
            <ExamProvider>
              <Outlet />
            </ExamProvider>
          }
        >
          <Route path="/" element={<LoginPage />} />
          <Route path="/exam-sessions" element={<StudentExamSessionsPage />} />
          <Route path="/waiting" element={<WaitingPage />} />
          <Route path="/exam" element={<ExamPage />} />
          <Route path="/completion" element={<CompletionPage />} />
        </Route>

        {/* Admin Routes */}
        <Route
          path="/admin/*"
          element={
            <AdminAuthProvider>
              <Routes>
                {/* Public admin route */}
                <Route path="login" element={<AdminLoginPage />} />

                {/* Protected admin routes */}
                <Route element={<ProtectedRoute />}>
                  <Route element={<AdminLayout />}>
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route
                      path="subjects"
                      element={<SubjectsPage />}
                    />
                    <Route path="question-pools" element={<QuestionPoolsPage />} />
                    <Route path="questions" element={<QuestionsPage />} />
                    <Route path="exam-matrices" element={<ExamMatricesPage />} />
                    <Route path="exam-sessions" element={<ExamSessionsPage />} />
                    <Route path="exam-sessions/:id" element={<ExamSessionDetailPage />} />
                    <Route path="reports" element={<ReportsPage />} />
                    <Route path="lecturers" element={<LecturersPage />} />
                    <Route path="hod-management" element={<HodManagementPage />} />
                    <Route path="students" element={<StudentsPage />} />
                    <Route path="my-classes" element={<MyClassesPage />} />
                    <Route path="profile" element={<ProfilePage />} />

                    {/* HOD Routes (Tổ trưởng bộ môn) */}
                    <Route path="hod/dashboard" element={<HodDashboard />} />
                    <Route path="hod/classes" element={<ClassesPage />} />
                    <Route path="hod/lecturers" element={<HodLecturersPage />} />

                    <Route path="upload-images" element={<UploadImagesPage />} />

                    <Route index element={<Navigate to="dashboard" replace />} />
                  </Route>
                </Route>
              </Routes>
            </AdminAuthProvider>
          }
        />

        {/* Redirect /admin to /admin/dashboard */}
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
