import mongoose from 'mongoose';

const petSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['Dog', 'Cat', 'Rabbit', 'Bird'], required: true },
    breed: { type: String, required: true, trim: true },
    age: { type: String, required: true, trim: true },
    health: { type: String, required: true, trim: true },
    desc: { type: String, required: true, trim: true },
    img: { type: String, default: '🐾' },
    shelter: { type: String, required: true, trim: true },
    status: { type: String, enum: ['Available', 'Adopted'], default: 'Available' }
  },
  { timestamps: true }
);

export default mongoose.model('Pet', petSchema);
