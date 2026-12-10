import { Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Crud from '../components/Crud.jsx';
import { SCREENS } from '../config.js';

export default function Screen() {
  const { name } = useParams();
  const { user } = useAuth();
  const cfg = SCREENS[name];
  if (!cfg || !cfg.roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Crud key={name} cfg={cfg} />;
}
