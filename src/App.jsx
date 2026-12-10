import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Layout from './Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import JobOrders from './pages/JobOrders.jsx';
import JobOrderDetail from './pages/JobOrderDetail.jsx';
import MyTasks from './pages/MyTasks.jsx';
import Invoices from './pages/Invoices.jsx';
import ActivityLogs from './pages/ActivityLogs.jsx';
import Screen from './pages/Screen.jsx';

function Guard({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Guard><Layout /></Guard>}>
        <Route index element={<Dashboard />} />
        <Route path="job-orders" element={<JobOrders />} />
        <Route path="job-orders/:id" element={<JobOrderDetail />} />
        <Route path="my-tasks" element={<MyTasks />} />
        <Route path="invoices" element={<Invoices />} />
        <Route path="activity-logs" element={<ActivityLogs />} />
        <Route path="screens/:name" element={<Screen />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
