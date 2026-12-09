import { useEffect, useState } from 'react';
import PetCard from '../components/PetCard.jsx';
import { api } from '../api.js';

export default function Home() {
  const [pets, setPets] = useState([]);
  const [q, setQ] = useState('');
  const [type, setType] = useState('All');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Re-query the API (debounced) whenever the filters change
  useEffect(() => {
    const t = setTimeout(() => {
      api.pets(q, type)
        .then(setPets)
        .catch(e => setError(e.message))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [q, type]);

  return (
    <>
      <section className="hero">
        <h1>Find a pet who needs a home</h1>
        <p>Browse pets from local shelters, apply online and chat with the shelter team.</p>
      </section>
      <main>
        <div className="filters">
          <input placeholder="Search by name or breed" value={q} onChange={e => setQ(e.target.value)} />
          <select value={type} onChange={e => setType(e.target.value)}>
            {['All', 'Dog', 'Cat', 'Rabbit', 'Bird'].map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        {error && <p className="msg">{error}</p>}
        <div className="grid">
          {loading ? <p>Loading pets…</p>
            : pets.length ? pets.map(p => <PetCard key={p._id} pet={p} withBtn />)
            : <p>No pets match your search.</p>}
        </div>
      </main>
      <footer>PawHome • SDC Full Stack Project</footer>
    </>
  );
}
