import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    if (form.password.length < 6) return setErr('Password must be at least 6 characters.');
    try {
      await api.signup(form);
      alert('Account created! Please log in.');
      navigate('/login');
    } catch (e2) { setErr(e2.message); }
  };

  return (
    <form className="auth" onSubmit={submit}>
      <h2>Create your account</h2>
      <input placeholder="Full name" required value={form.name} onChange={set('name')} />
      <input type="email" placeholder="Email" required value={form.email} onChange={set('email')} />
      <input type="password" placeholder="Password (min 6 characters)" required value={form.password} onChange={set('password')} />
      <p className="msg">{err}</p>
      <button className="btn">Sign up</button>
      <small>Already registered? <Link to="/login">Log in</Link></small>
    </form>
  );
}
