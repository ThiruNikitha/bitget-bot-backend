import User from '../models/User.js';
import Batch from '../models/Batch.js';
import SystemSettings from '../models/SystemSettings.js';
import { BitgetService } from './bitget.js';

export class TradingEngine {
    private isRunning = false;
    private checkInterval = 60 * 1000; // 1 minute

    async start() {
        if (this.isRunning) return;
        this.isRunning = true;
        console.log('Trading Engine started...');
        this.loop();
    }

    private async loop() {
        while (this.isRunning) {
            try {
                await this.monitorCoins();
                await this.checkExits();
            } catch (error) {
                console.error('Error in trading loop:', error);
            }
            await new Promise(resolve => setTimeout(resolve, this.checkInterval));
        }
    }

    private async monitorCoins() {
        const settings = await SystemSettings.findOne();
        if (!settings || settings.isSystemPaused) return;

        // In a real app, we'd iterate over a list of monitorable coins.
        // For this demo, let's assume a set of default coins.
        const symbols = ['BTC', 'ETH', 'SOL', 'XRP', 'ADA'];

        for (const symbol of symbols) {
            const bitget = new BitgetService();
            const livePrice = await bitget.getLivePrice(symbol);
            const ath = await bitget.getATH(symbol);
            const drop = ((ath - livePrice) / ath) * 100;

            console.log(`Checking ${symbol}: Price ${livePrice}, ATH ${ath}, Drop ${drop.toFixed(2)}%`);

            // Check users who might be eligible
            const users = await User.find({ accountStatus: 'active', isLocked: false });

            for (const user of users) {
                await this.processUserTiers(user, symbol, livePrice, drop, ath, settings);
            }
        }
    }

    private async processUserTiers(user: any, symbol: string, currentPrice: number, drop: number, ath: number, settings: any) {
        // Check if user has available slots
        if (user.usedSlots >= user.maxSlots) return;

        // Tier 1 Check
        if (drop >= settings.tier1_drop) {
            await this.tryOpenPosition(user, symbol, currentPrice, 1, ath);
        }
        // Tier 2 Check
        else if (drop >= settings.tier2_drop) {
            await this.tryOpenPosition(user, symbol, currentPrice, 2, ath);
        }
        // Tier 3 Check
        else if (drop >= settings.tier3_drop) {
            await this.tryOpenPosition(user, symbol, currentPrice, 3, ath);
        }
    }

    private async tryOpenPosition(user: any, symbol: string, price: number, tier: number, ath: number) {
        // Check if this user already has an open batch for this coin + tier
        const existing = await Batch.findOne({ userId: user._id, coin: symbol, tier: tier as any, status: 'open' });
        if (existing) return;

        console.log(`Opening TIER ${tier} position for user ${user.email} on ${symbol}`);

        // Mock mode execution
        const investedUsdt = user.investmentPerPosition;
        const coinSize = investedUsdt / price;

        const newBatch = new Batch({
            userId: user._id,
            coin: symbol,
            tier,
            mode: 'mock', // Defaulting to mock for safety in initial deployment
            entryPrice: price,
            investedUsdt,
            coinSize,
            status: 'open',
            athAtEntry: ath,
            executionType: 'auto'
        });

        await newBatch.save();
        user.usedSlots += 1;
        await user.save();
    }

    private async checkExits() {
        const settings = await SystemSettings.findOne();
        if (!settings || settings.isSystemPaused) return;

        const openBatches = await Batch.find({ status: 'open' }).populate('userId');

        for (const batch of openBatches) {
            const user = batch.userId as any;
            const bitget = new BitgetService();
            const currentPrice = await bitget.getLivePrice(batch.coin);

            const profitTarget = batch.tier === 1 ? settings.tier1_profit :
                batch.tier === 2 ? settings.tier2_profit :
                    batch.tier === 3 ? settings.tier3_profit : 2; // Default 2% for manual

            const currentReturn = currentPrice * batch.coinSize;
            const targetReturn = batch.investedUsdt * (1 + profitTarget / 100);

            if (currentReturn >= targetReturn) {
                console.log(`Closing Batch ${batch._id} for user ${user.email} on ${batch.coin} at ${currentPrice}`);

                batch.status = 'closed';
                batch.exitPrice = currentPrice;
                batch.profitUsdt = currentReturn - batch.investedUsdt;

                const FeeManager = (await import('./fee-manager.js')).FeeManager;
                await FeeManager.calculateAndApplyFee(batch, user);

                await batch.save();
                user.usedSlots -= 1;
                await user.save();
            }
        }
    }
}
