import { Link } from 'react-router-dom';

export default function PetCard({ pet, withBtn }) {
  const isUrl = pet.img?.startsWith('http');
  return (
    <div className="pet">
      <div className="pic">{isUrl ? <img src={pet.img} alt={pet.name} /> : pet.img}</div>
      <div className="body">
        <h3>
          {pet.name} <span className={`tag ${pet.status === 'Available' ? '' : 'adopted'}`}>{pet.status}</span>
        </h3>
        <div>{pet.type} • {pet.breed} • {pet.age}</div>
        <div><b>Health:</b> {pet.health}</div>
        <div>{pet.desc}</div>
        <small>📍 {pet.shelter}</small>
        {withBtn && pet.status === 'Available' && (
          <Link className="btn" to={`/user?apply=${pet._id}`}>Adopt {pet.name}</Link>
        )}
      </div>
    </div>
  );
}
