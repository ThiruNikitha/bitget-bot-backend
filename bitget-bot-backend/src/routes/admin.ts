import express from 'express';
import SystemSettings from '../models/SystemSettings.js';
import User from '../models/User.js';

const router = express.Router();

// Admin Middleware check would go here

// Update Strategy
router.post('/strategy', async (req, res) => {
    try {
        const settings = await SystemSettings.findOneAndUpdate({}, req.body, { upsert: true, new: true });
        res.json(settings);
    } catch (error) {
        res.status(500).json({ error: (error as any).message });
    }
});

// Manage Users
router.get('/users', async (req, res) => {
    const users = await User.find().select('-passwordHash');
    res.json(users);
});

router.post('/user-status', async (req, res) => {
    const { userId, status, isVip } = req.body;
    await User.findByIdAndUpdate(userId, { accountStatus: status, isVip });
    res.json({ message: 'User updated' });
});

export default router;
