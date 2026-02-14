import mongoose from 'mongoose';

const BookingSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: [true, 'Please provide a name'],
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
  },
  serviceType: {
    type: String,
    required: [true, 'Please specify a service'],
  },
  date: {
    type: Date,
    required: [true, 'Please provide a date and time'],
  },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Cancelled'],
    default: 'Pending',
  },
  // NEW FIELD: Tracks which Admin "owns" or has confirmed this booking
  assignedTo: {
    type: String, // Stores the Admin's Email or ID
    default: null, // Null means it's still available for any Admin to claim
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Use existing model if available to prevent recompilation errors in Next.js
export default mongoose.models.Booking || mongoose.model('Booking', BookingSchema);