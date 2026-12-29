import { Navigate, Route, Routes } from 'react-router-dom';
import { LoadingScreen } from '../components/LoadingScreen';
import { AuthProvider, useAuth } from '../features/auth/AuthProvider';
import { AuthScreen } from '../features/auth/AuthScreen';
import { FirebaseSetup } from '../features/auth/FirebaseSetup';
import { VerifyEmail } from '../features/auth/VerifyEmail';
import { TaskManagerPage } from '../features/tasks/TaskManagerPage';
import { useWorkspace, WorkspaceProvider } from '../features/lists/WorkspaceProvider';
import { WorkspaceSetup } from '../features/lists/WorkspaceSetup';

function WorkspaceGate() {
  const { workspace, loading, error } = useWorkspace();

  if (loading) return <LoadingScreen label="Loading your workspace…" />;
  if (error) return <LoadingScreen label={error} />;
  if (!workspace) return <WorkspaceSetup />;
  return <TaskManagerPage workspace={workspace} />;
}

function AppRoutes() {
  const { user, loading, configured } = useAuth();

  if (!configured) return <FirebaseSetup />;
  if (loading) return <LoadingScreen />;
  if (!user) return <AuthScreen />;
  if (!user.emailVerified) return <VerifyEmail />;

  return (
    <WorkspaceProvider>
      <Routes>
        <Route path="/" element={<WorkspaceGate />} />
        <Route path="/tasks/:taskId" element={<WorkspaceGate />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </WorkspaceProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
