import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  email: string;
  phone: string;
  passwordHash: string;
  role: 'user' | 'admin';
  bitgetApiKey?: string;
  bitgetApiSecret?: string;
  bitgetPassphrase?: string;
  isVip: boolean;
  advanceFeeBalance: number;
  totalFeeDue: number;
  isLocked: boolean;
  maxSlots: number;
  usedSlots: number;
  investmentPerPosition: number; // Global for user
  accountStatus: 'active' | 'blocked';
}

const UserSchema: Schema = new Schema({
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  bitgetApiKey: { type: String },
  bitgetApiSecret: { type: String },
  bitgetPassphrase: { type: String },
  isVip: { type: Boolean, default: false },
  advanceFeeBalance: { type: Number, default: 0 },
  totalFeeDue: { type: Number, default: 0 },
  isLocked: { type: Boolean, default: false },
  maxSlots: { type: Number, default: 5 },
  usedSlots: { type: Number, default: 0 },
  investmentPerPosition: { type: Number, default: 10 },
  accountStatus: { type: String, enum: ['active', 'blocked'], default: 'active' }
}, { timestamps: true });

export default mongoose.model<IUser>('User', UserSchema);
