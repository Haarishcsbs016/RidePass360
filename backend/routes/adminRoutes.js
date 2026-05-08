import express from 'express';
import QRCode from 'qrcode';
import User from '../models/User.js';
import Pass from '../models/Pass.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/users', protect, admin, async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/passes', protect, admin, async (req, res) => {
    try {
        const passes = await Pass.find({}).populate('userId', 'name email phone');
        res.json(passes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.put('/passes/:id/approve', protect, admin, async (req, res) => {
    try {
        const pass = await Pass.findById(req.params.id);
        if (pass) {
            pass.status = 'Approved';
            
            // Set expiry date based on duration
            const expiry = new Date();
            if (pass.duration === 'Weekly') expiry.setDate(expiry.getDate() + 7);
            else if (pass.duration === 'Monthly') expiry.setMonth(expiry.getMonth() + 1);
            else if (pass.duration === 'Quarterly') expiry.setMonth(expiry.getMonth() + 3);
            
            pass.expiryDate = expiry;

            // Generate QR Code containing Pass ID and essential info
            const qrData = JSON.stringify({
                passId: pass._id,
                userId: pass.userId,
                name: pass.name,
                route: pass.route,
                expiry: pass.expiryDate
            });

            pass.qrCode = await QRCode.toDataURL(qrData);

            const updatedPass = await pass.save();
            res.json(updatedPass);
        } else {
            res.status(404).json({ message: 'Pass not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.put('/passes/:id/reject', protect, admin, async (req, res) => {
    try {
        const pass = await Pass.findById(req.params.id);
        if (pass) {
            pass.status = 'Rejected';
            const updatedPass = await pass.save();
            res.json(updatedPass);
        } else {
            res.status(404).json({ message: 'Pass not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
