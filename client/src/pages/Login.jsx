import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');

  const submit = async e => {
    e.preventDefault();
    try {
      const u = await login(email, password);
      const fallback = u.role === 'admin' ? '/admin' : '/user';
      // only honor the saved destination if it belongs to this role
      const from = state?.from;
      navigate(from && from.startsWith(fallback) ? from : fallback, { replace: true });
    } catch (e2) { setErr(e2.message); }
  };

  return (
    <form className="auth" onSubmit={submit}>
      <h2>Log in</h2>
      <input type="email" placeholder="Email" required value={email} onChange={e => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" required value={password} onChange={e => setPassword(e.target.value)} />
      <p className="msg">{err}</p>
      <button className="btn">Log in</button>
      <small>
        New here? <Link to="/signup">Create an account</Link><br />
        Admin demo: admin@pawhome.com / admin123
      </small>
    </form>
  );
}
