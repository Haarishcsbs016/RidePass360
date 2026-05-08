import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  passId: { type: mongoose.Schema.Types.ObjectId, ref: 'Pass', required: true },
  amount: { type: Number, required: true },
  paymentStatus: { type: String, enum: ['Success', 'Failed', 'Pending'], default: 'Pending' },
  transactionId: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model('Payment', paymentSchema);
