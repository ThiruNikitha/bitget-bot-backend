import mongoose, { Schema, Document } from 'mongoose';

export interface ISystemSettings extends Document {
    tier1_drop: number; // e.g. 45
    tier1_profit: number; // e.g. 2
    tier2_drop: number; // e.g. 55
    tier2_profit: number; // e.g. 2
    tier3_drop: number; // e.g. 65
    tier3_profit: number; // e.g. 2
    adminWalletAddress: string;
    announcements: {
        title: string;
        content: string;
        date: Date;
        isActive: boolean;
    }[];
    isSystemPaused: boolean;
}

const SystemSettingsSchema: Schema = new Schema({
    tier1_drop: { type: Number, default: 45 },
    tier1_profit: { type: Number, default: 2 },
    tier2_drop: { type: Number, default: 55 },
    tier2_profit: { type: Number, default: 2 },
    tier3_drop: { type: Number, default: 65 },
    tier3_profit: { type: Number, default: 2 },
    adminWalletAddress: { type: String, required: true },
    announcements: [{
        title: { type: String, required: true },
        content: { type: String, required: true },
        date: { type: Date, default: Date.now },
        isActive: { type: Boolean, default: true }
    }],
    isSystemPaused: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model<ISystemSettings>('SystemSettings', SystemSettingsSchema);
