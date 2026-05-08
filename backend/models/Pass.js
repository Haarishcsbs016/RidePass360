import mongoose from 'mongoose';

const passSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  route: { type: String, required: true },
  duration: { type: String, required: true, enum: ['Weekly', 'Monthly', 'Quarterly'] },
  category: { type: String, enum: ['Student', 'General'], default: 'General' },
  boardingPoint: { type: String, required: true },
  destination: { type: String, required: true },
  expiryDate: { type: Date },
  qrCode: { type: String }, // Base64 string or URL
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
}, { timestamps: true });

export default mongoose.model('Pass', passSchema);
