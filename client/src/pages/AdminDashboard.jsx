import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { usePolling } from '../hooks.js';
import Chat from '../components/Chat.jsx';

const emptyPet = { name: '', type: 'Dog', breed: '', age: '', health: '', desc: '', shelter: '', img: '' };

export default function AdminDashboard() {
  const [pets, setPets] = useState([]);
  const [apps, setApps] = useState([]);
  const [msgs, setMsgs] = useState([]);
  const [form, setForm] = useState(emptyPet);
  const [active, setActive] = useState('');
  const [text, setText] = useState('');

  const loadPets = () => api.pets().then(setPets);
  const loadApps = () => api.applications().then(setApps);
  const loadMsgs = () => api.messages().then(setMsgs).catch(() => {});
  const refresh = () => Promise.all([loadPets(), loadApps(), loadMsgs()]);

  useEffect(() => { refresh().catch(e => alert(e.message)); }, []);
  usePolling(loadMsgs, 2000);

  const guarded = fn => async (...a) => {
    try { await fn(...a); } catch (e) { alert(e.message); }
  };

  const addPet = guarded(async e => {
    e.preventDefault();
    await api.addPet(form);
    setForm(emptyPet);
    await loadPets();
  });
  const toggle = guarded(async id => { await api.togglePet(id); await loadPets(); });
  const delPet = guarded(async id => {
    if (!confirm('Delete this pet?')) return;
    await api.deletePet(id);
    await loadPets();
  });
  const setBg = guarded(async (id, v) => { await api.setBackground(id, v); await loadApps(); });
  const decide = guarded(async (id, status) => {
    await api.decide(id, status);
    await Promise.all([loadApps(), loadPets()]);
  });
  const send = guarded(async e => {
    e.preventDefault();
    if (!text.trim() || !active) return;
    await api.sendMessage({ user: active, text });
    setText('');
    loadMsgs();
  });

  const threads = [...new Set(msgs.map(m => m.user))];
  const set = k => e => setForm({ ...form, [k]: e.target.value });
  const stats = [
    ['Total pets', pets.length],
    ['Available', pets.filter(p => p.status === 'Available').length],
    ['Adopted', pets.filter(p => p.status === 'Adopted').length],
    ['Pending applications', apps.filter(a => a.status === 'Pending').length]
  ];

  return (
    <main>
      <h2>Admin panel</h2>
      <div className="stats">
        {stats.map(([l, n]) => <div className="stat" key={l}><b>{n}</b>{l}</div>)}
      </div>

      <div className="two">
        <form className="panel" onSubmit={addPet}>
          <h3>Add a pet</h3>
          <input placeholder="Name" required value={form.name} onChange={set('name')} />
          <select value={form.type} onChange={set('type')}>
            {['Dog', 'Cat', 'Rabbit', 'Bird'].map(t => <option key={t}>{t}</option>)}
          </select>
          <input placeholder="Breed" required value={form.breed} onChange={set('breed')} />
          <input placeholder="Age (e.g. 2 years)" required value={form.age} onChange={set('age')} />
          <input placeholder="Health record (vaccines, etc.)" required value={form.health} onChange={set('health')} />
          <input placeholder="Short description" required value={form.desc} onChange={set('desc')} />
          <input placeholder="Shelter name" required value={form.shelter} onChange={set('shelter')} />
          <input placeholder="Photo URL (or leave empty for an emoji)" value={form.img} onChange={set('img')} />
          <button className="btn">Add pet</button>
        </form>

        <div className="panel">
          <h3>Manage pets</h3>
          <div className="tablewrap">
            <table>
              <thead><tr><th>Name</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {pets.map(p => (
                  <tr key={p._id}>
                    <td>{p.name}</td><td>{p.type}</td><td>{p.status}</td>
                    <td className="row">
                      <button className="btn sm alt" onClick={() => toggle(p._id)}>
                        {p.status === 'Available' ? 'Mark adopted' : 'Mark available'}
                      </button>
                      <button className="btn sm bad" onClick={() => delPet(p._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 24 }}>
        <h3>Adoption applications</h3>
        <div className="tablewrap">
          <table>
            <thead><tr><th>Applicant</th><th>Pet</th><th>Details</th><th>Background check</th><th>Decision</th></tr></thead>
            <tbody>
              {apps.length ? apps.map(a => (
                <tr key={a._id}>
                  <td>{a.name}<br /><small>{a.email}</small></td>
                  <td>{a.petName}</td>
                  <td>{a.home}<br /><small>{a.exp}</small><br /><small>"{a.reason}"</small></td>
                  <td>
                    <select value={a.bg} onChange={e => setBg(a._id, e.target.value)}>
                      {['Not started', 'Passed', 'Failed'].map(o => <option key={o}>{o}</option>)}
                    </select>
                  </td>
                  <td>
                    <span className={`tag ${a.status}`}>{a.status}</span>
                    <div className="row" style={{ marginTop: 6 }}>
                      <button className="btn sm" onClick={() => decide(a._id, 'Approved')}>Approve</button>
                      <button className="btn sm bad" onClick={() => decide(a._id, 'Rejected')}>Reject</button>
                    </div>
                  </td>
                </tr>
              )) : <tr><td colSpan="5">No applications yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 24 }}>
        <h3>Messages</h3>
        <select value={active} onChange={e => setActive(e.target.value)}>
          <option value="">Select a conversation</option>
          {threads.map(u => <option key={u}>{u}</option>)}
        </select>
        <Chat messages={msgs.filter(m => m.user === active)} mine="admin"
          labelFor={m => (m.from === 'admin' ? 'You' : m.user)} empty={null} />
        <form className="row" onSubmit={send}>
          <input style={{ flex: 1 }} placeholder="Reply to the adopter" value={text} onChange={e => setText(e.target.value)} />
          <button className="btn">Send</button>
        </form>
      </div>
    </main>
  );
}
