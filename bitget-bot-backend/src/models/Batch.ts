import mongoose, { Schema, Document } from 'mongoose';

export interface IBatch extends Document {
    userId: mongoose.Types.ObjectId;
    coin: string;
    tier: 1 | 2 | 3 | 'manual';
    mode: 'real' | 'mock';
    entryPrice: number;
    investedUsdt: number;
    coinSize: number;
    status: 'open' | 'closed';
    exitPrice?: number;
    profitUsdt?: number;
    feeCharged?: number;
    athAtEntry: number;
    executionType: 'auto' | 'manual';
}

const BatchSchema: Schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    coin: { type: String, required: true },
    tier: { type: Schema.Types.Mixed, required: true }, // 1, 2, 3 or 'manual'
    mode: { type: String, enum: ['real', 'mock'], required: true },
    entryPrice: { type: Number, required: true },
    investedUsdt: { type: Number, required: true },
    coinSize: { type: Number, required: true },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    exitPrice: { type: Number },
    profitUsdt: { type: Number },
    feeCharged: { type: Number },
    athAtEntry: { type: Number, required: true },
    executionType: { type: String, enum: ['auto', 'manual'], required: true }
}, { timestamps: true });

export default mongoose.model<IBatch>('Batch', BatchSchema);
