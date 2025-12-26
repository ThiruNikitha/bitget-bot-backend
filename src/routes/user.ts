import express from 'express';
import User from '../models/User.js';
import Batch from '../models/Batch.js';
import SystemSettings from '../models/SystemSettings.js';

const router = express.Router();

// Get Dashboard Data
router.get('/dashboard', async (req: any, res) => {
    try {
        const user = await User.findById(req.user.id);
        const openBatches = await Batch.find({ userId: req.user.id, status: 'open' });
        const closedBatches = await Batch.find({ userId: req.user.id, status: 'closed' }).limit(10);
        const settings = await SystemSettings.findOne();

        // Mock vs Real Logic
        const mockData = {
            totalAsset: 10000 + (user?.advanceFeeBalance || 0), // Base mock
            openPositions: openBatches.filter(b => b.mode === 'mock').length,
            // ... more fields as per spec
        };

        res.json({ user, openBatches, closedBatches, announcement: settings?.announcements.filter(a => a.isActive)[0] });
    } catch (error) {
        res.status(500).json({ error: (error as any).message });
    }
});

// Update User Settings (Simplified)
router.post('/settings', async (req: any, res) => {
    try {
        const { maxSlots, investmentPerPosition } = req.body;
        await User.findByIdAndUpdate(req.user.id, { maxSlots, investmentPerPosition });
        res.json({ message: 'Settings updated' });
    } catch (error) {
        res.status(500).json({ error: (error as any).message });
    }
});

export default router;
