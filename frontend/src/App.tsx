import { Navigate, Route, Routes } from "react-router-dom";
import { getToken } from "./apollo";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import TaskDetail from "./pages/TaskDetail";

// Each one checks the token before showing its page
const Home = () => (getToken() ? <Dashboard /> : <Navigate to="/login" replace />);
const Detail = () => (getToken() ? <TaskDetail /> : <Navigate to="/login" replace />);
const Login = () => (getToken() ? <Navigate to="/" replace /> : <AuthPage />);

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/tasks/:id" element={<Detail />} />
      <Route path="/login" element={<Login />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}