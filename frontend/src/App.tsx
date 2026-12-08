import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { getToken } from "./auth";
import Layout from "./components/Layout";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import TaskDetail from "./pages/TaskDetail";
import TaskEditor from "./pages/TaskEditor";
import TaskList from "./pages/TaskList";

// Private pages need a token. The server still checks it on every request.
const Private = ({ children }: { children: ReactNode }) =>
  getToken() ? children : <Navigate to="/login" replace />;
const GuestOnly = ({ children }: { children: ReactNode }) =>
  getToken() ? <Navigate to="/" replace /> : children;

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><AuthPage key="login" /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><AuthPage key="register" isRegister /></GuestOnly>} />

      {/* Every page inside this route is protected */}
      <Route element={<Private><Layout /></Private>}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/tasks" element={<TaskList />} />
        <Route path="/tasks/new" element={<TaskEditor />} />
        <Route path="/tasks/:id" element={<TaskDetail />} />
        <Route path="/tasks/:id/edit" element={<TaskEditor />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
