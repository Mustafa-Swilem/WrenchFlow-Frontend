import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from './auth.jsx';

const LINKS = [
  ['/', 'لوحة التحكم', ['Admin', 'Receptionist', 'Technician']],
  ['/job-orders', 'أوامر الشغل', ['Admin', 'Receptionist']],
  ['/my-tasks', 'مهامي', ['Technician']],
  ['/invoices', 'الفواتير', ['Admin', 'Receptionist']],
  ['/screens/customers', 'العملاء', ['Admin', 'Receptionist']],
  ['/screens/vehicles', 'السيارات', ['Admin', 'Receptionist']],
  ['/screens/spare-parts', 'قطع الغيار', ['Admin', 'Receptionist']],
  ['/screens/specializations', 'التخصصات', ['Admin']],
  ['/screens/users', 'المستخدمين', ['Admin']],
  ['/activity-logs', 'سجل النشاط', ['Admin']],
];

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="app">
      <aside className="side">
        <div className="logo">WrenchFlow</div>
        {LINKS.filter((l) => l[2].includes(user.role)).map(([to, label]) => (
          <NavLink key={to} to={to} end={to === '/'} className="nav">{label}</NavLink>
        ))}
        <button className="nav out" onClick={logout}>تسجيل خروج</button>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}
