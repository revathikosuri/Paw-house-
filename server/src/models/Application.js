import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
    petName: { type: String, required: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    home: { type: String, required: true },
    exp: { type: String, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
    bg: { type: String, enum: ['Not started', 'Passed', 'Failed'], default: 'Not started' }
  },
  { timestamps: true }
);

export default mongoose.model('Application', applicationSchema);
