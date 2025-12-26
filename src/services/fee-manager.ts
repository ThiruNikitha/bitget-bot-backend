import User from '../models/User.js';
import Batch from '../models/Batch.js';
import SystemSettings from '../models/SystemSettings.js';

export class FeeManager {
    private static FEE_RATE = 0.02; // 2% of profit

    static async calculateAndApplyFee(batch: any, user: any) {
        if (user.isVip) return 0;

        const profit = (batch.exitPrice! * batch.coinSize) - batch.investedUsdt;
        if (profit <= 0) return 0;

        const fee = profit * this.FEE_RATE;
        batch.feeCharged = fee;

        // Deduction logic
        if (user.advanceFeeBalance >= fee) {
            user.advanceFeeBalance -= fee;
        } else {
            const remaining = fee - user.advanceFeeBalance;
            user.advanceFeeBalance = 0;
            user.totalFeeDue += remaining;
        }

        // Check for Lock
        if (user.totalFeeDue >= 10) {
            user.isLocked = true;
        }

        await user.save();
        return fee;
    }

    static async processPayment(userId: string, amount: number, txHash: string) {
        const user = await User.findById(userId);
        if (!user) throw new Error('User not found');

        // In a real system, we'd verify the txHash here
        user.totalFeeDue -= amount;
        if (user.totalFeeDue < 0) {
            user.advanceFeeBalance += Math.abs(user.totalFeeDue);
            user.totalFeeDue = 0;
        }

        if (user.totalFeeDue < 10) {
            user.isLocked = false;
        }

        await user.save();
    }
}
