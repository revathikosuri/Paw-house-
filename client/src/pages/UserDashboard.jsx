import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { usePolling } from '../hooks.js';
import Chat from '../components/Chat.jsx';

function ApplyForm({ petId, onDone }) {
  const [pet, setPet] = useState(null);
  const [form, setForm] = useState({ home: 'House with garden', exp: 'First-time owner', reason: '', agree: false });
  const [err, setErr] = useState('');

  useEffect(() => { api.pet(petId).then(setPet).catch(() => setPet(false)); }, [petId]);
  if (pet === null || pet === false || pet.status !== 'Available') return null;

  const submit = async e => {
    e.preventDefault();
    try {
      await api.apply({ petId, home: form.home, exp: form.exp, reason: form.reason });
      onDone();
    } catch (e2) { setErr(e2.message); alert(e2.message); }
  };

  return (
    <>
      <h2>Adoption application for {pet.name}</h2>
      <form className="panel" onSubmit={submit}>
        <select value={form.home} onChange={e => setForm({ ...form, home: e.target.value })}>
          <option>House with garden</option><option>Apartment</option><option>Rented home</option>
        </select>
        <select value={form.exp} onChange={e => setForm({ ...form, exp: e.target.value })}>
          <option>First-time owner</option><option>Had pets before</option><option>Experienced owner</option>
        </select>
        <textarea rows="3" required placeholder={`Why do you want to adopt ${pet.name}?`}
          value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} />
        <label>
          <input type="checkbox" required style={{ width: 'auto' }} checked={form.agree}
            onChange={e => setForm({ ...form, agree: e.target.checked })} />{' '}
          I agree to a background check and a home visit.
        </label>
        {err && <p className="msg">{err}</p>}
        <button className="btn">Submit application</button>
      </form>
    </>
  );
}

export default function UserDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const applyId = params.get('apply');
  const [apps, setApps] = useState([]);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');

  const loadApps = () => api.applications().then(setApps).catch(() => {});
  const loadMsgs = () => api.messages().then(setMsgs).catch(() => {});

  useEffect(() => { loadApps(); }, []);
  usePolling(loadMsgs, 2000);

  const send = async e => {
    e.preventDefault();
    if (!text.trim()) return;
    await api.sendMessage({ text });
    setText('');
    loadMsgs();
  };

  return (
    <main>
      {applyId && (
        <div>
          <ApplyForm petId={applyId} onDone={() => { navigate('/user', { replace: true }); loadApps(); }} />
        </div>
      )}
      <div className="two">
        <div className="panel">
          <h2>My applications</h2>
          <div className="tablewrap">
            <table>
              <thead><tr><th>Pet</th><th>Date</th><th>Background check</th><th>Status</th></tr></thead>
              <tbody>
                {apps.length ? apps.map(a => (
                  <tr key={a._id}>
                    <td>{a.petName}</td>
                    <td>{new Date(a.createdAt).toLocaleDateString()}</td>
                    <td><span className={`tag ${a.bg.replace(' ', '-')}`}>{a.bg}</span></td>
                    <td><span className={`tag ${a.status}`}>{a.status}</span></td>
                  </tr>
                )) : (
                  <tr><td colSpan="4">No applications yet. <Link to="/">Browse pets</Link>.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        <div className="panel">
          <h2>Chat with shelter</h2>
          <Chat messages={msgs} mine="user" labelFor={m => (m.from === 'user' ? 'You' : 'Shelter')}
            empty={<small>Say hello to the shelter team!</small>} />
          <form className="row" onSubmit={send}>
            <input style={{ flex: 1 }} placeholder="Type a message" value={text} onChange={e => setText(e.target.value)} />
            <button className="btn">Send</button>
          </form>
        </div>
      </div>
    </main>
  );
}
