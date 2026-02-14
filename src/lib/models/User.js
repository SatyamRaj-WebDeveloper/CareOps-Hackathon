import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  // 1. Admin Login Credentials
  email: {
    type: String,
    required: [true, "Please provide an email"],
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: [true, "Please provide a password"],
  },

  // 2. Business Identity (Collected in Onboarding Step 1)
  businessName: {
    type: String,
    required: [true, "Business name is required"],
    trim: true,
  },
  address: {
    type: String,
  },

  // 3. Communication Preferences (Collected in Onboarding Step 2)
  preferences: {
    notificationsEnabled: { type: Boolean, default: true },
    emailAlerts: { type: Boolean, default: false },
    smsAlerts: { type: Boolean, default: false },
  },

  // 4. Metadata for Operations
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Check if model exists before compiling to prevent Next.js Hot Reload errors
export default mongoose.models.User || mongoose.model("User", UserSchema);