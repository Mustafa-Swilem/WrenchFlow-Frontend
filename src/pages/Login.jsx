import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { Alert } from '../ui.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ username: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { await login(f.username, f.password); nav('/'); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  };

  return (
    <div className="login">
      <form className="card login-box" onSubmit={submit}>
        <h1>WrenchFlow</h1>
        <p className="lbl">سجّل دخولك لإدارة الورشة</p>
        <label>اسم المستخدم
          <input required value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} />
        </label>
        <label>كلمة المرور
          <input type="password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        </label>
        <Alert msg={err} />
        <button className="btn" disabled={busy}>{busy ? '...' : 'دخول'}</button>
      </form>
    </div>
  );
}
