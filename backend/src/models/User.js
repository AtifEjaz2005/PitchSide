import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ALL_ROLES, PLAYER_POSITIONS, ROLES } from '../constants/roles.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    roles: {
      type: [String],
      enum: ALL_ROLES,
      default: [ROLES.PLAYER],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'User must have at least one role',
      },
    },
    profile: {
      avatarUrl: { type: String, default: '' },
      age: { type: Number, min: 10, max: 70 },
      position: { type: String, enum: [...PLAYER_POSITIONS, ''], default: '' },
      bio: { type: String, maxlength: 500, default: '' },
      phone: { type: String, maxlength: 30, default: '' },
      city: { type: String, maxlength: 60, default: '' },
      companyName: { type: String, maxlength: 100, default: '' },
      website: { type: String, maxlength: 200, default: '' },
    },
    // Subset Pattern: frequently displayed summary stats
    statsSummary: {
      matchesPlayed: { type: Number, default: 0, min: 0 },
      goals: { type: Number, default: 0, min: 0 },
      assists: { type: Number, default: 0, min: 0 },
      yellowCards: { type: Number, default: 0, min: 0 },
      redCards: { type: Number, default: 0, min: 0 },
    },
    isActive: { type: Boolean, default: true },
    isSuspended: { type: Boolean, default: false },
    suspensionReason: { type: String, default: '' },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

// Compound index for Sponsor talent filtering
userSchema.index({ roles: 1, 'statsSummary.goals': -1 });

// Hash password before saving if modified
userSchema.pre('save', async function () {
  if (!this.isModified('passwordHash')) return;
  const salt = await bcrypt.genSalt(10);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

userSchema.methods.toSafeObject = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    roles: this.roles,
    profile: this.profile,
    statsSummary: this.statsSummary,
    isActive: this.isActive,
    isSuspended: this.isSuspended,
    lastLoginAt: this.lastLoginAt,
    createdAt: this.createdAt,
  };
};

const User = mongoose.model('User', userSchema);
export default User;
