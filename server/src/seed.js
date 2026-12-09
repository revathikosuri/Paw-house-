import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from './models/User.js';
import Pet from './models/Pet.js';

export const demoPets = [
  { name: 'Bruno', type: 'Dog', breed: 'Labrador', age: '2 years', health: 'Vaccinated, neutered', desc: 'Friendly and loves to play fetch.', img: '🐶', shelter: 'Happy Tails Shelter' },
  { name: 'Misty', type: 'Cat', breed: 'Persian', age: '1 year', health: 'Vaccinated, dewormed', desc: 'Calm cat who enjoys naps in the sun.', img: '🐱', shelter: 'Whisker Haven' },
  { name: 'Coco', type: 'Rabbit', breed: 'Holland Lop', age: '8 months', health: 'Healthy, checked', desc: 'Gentle bunny, great with kids.', img: '🐰', shelter: 'Happy Tails Shelter' },
  { name: 'Rocky', type: 'Dog', breed: 'Indian Pariah', age: '3 years', health: 'Vaccinated, microchipped', desc: 'Loyal and smart street rescue.', img: '🐕', shelter: 'City Animal Care' },
  { name: 'Luna', type: 'Cat', breed: 'Siamese', age: '4 years', health: 'Vaccinated, neutered', desc: 'Talkative and affectionate.', img: '😺', shelter: 'Whisker Haven' },
  { name: 'Kiwi', type: 'Bird', breed: 'Budgie', age: '1 year', health: 'Healthy', desc: 'Cheerful little bird that whistles.', img: '🦜', shelter: 'City Animal Care' }
];

// Inserts the admin account and demo pets only when the collections are empty.
export async function seedIfEmpty() {
  if (!(await User.exists({ role: 'admin' }))) {
    await User.create({
      name: 'Shelter Admin',
      email: 'admin@pawhome.com',
      password: await bcrypt.hash('admin123', 10),
      role: 'admin'
    });
    console.log('Seeded admin: admin@pawhome.com / admin123');
  }
  if ((await Pet.countDocuments()) === 0) {
    await Pet.insertMany(demoPets);
    console.log('Seeded demo pets');
  }
}

// `npm run seed` -> run standalone
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('seed.js')) {
  await mongoose.connect(process.env.MONGO_URI);
  await seedIfEmpty();
  await mongoose.disconnect();
}
