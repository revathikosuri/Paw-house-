import mongoose from 'mongoose';

// One chat thread per adopter, identified by the adopter's email.
const messageSchema = new mongoose.Schema(
  {
    user: { type: String, required: true, lowercase: true, index: true },
    from: { type: String, enum: ['user', 'admin'], required: true },
    text: { type: String, required: true, trim: true, maxlength: 2000 }
  },
  { timestamps: true }
);

export default mongoose.model('Message', messageSchema);
