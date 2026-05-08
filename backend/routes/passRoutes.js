import express from 'express';
import QRCode from 'qrcode';
import Pass from '../models/Pass.js';
import Payment from '../models/Payment.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/apply', protect, async (req, res) => {
    try {
        const { name, route, duration, category, boardingPoint, destination } = req.body;
        
        const pass = new Pass({
            userId: req.user._id,
            name, route, duration, category, boardingPoint, destination
        });

        const createdPass = await pass.save();
        res.status(201).json(createdPass);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/payment', protect, async (req, res) => {
    try {
        const { passId, amount, paymentStatus, transactionId } = req.body;
        
        const payment = new Payment({
            userId: req.user._id,
            passId, amount, paymentStatus, transactionId
        });

        await payment.save();

        if (paymentStatus === 'Success') {
             res.status(200).json({ message: 'Payment recorded', payment });
        } else {
             res.status(400).json({ message: 'Payment failed' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/my-passes', protect, async (req, res) => {
    try {
        const passes = await Pass.find({ userId: req.user._id });
        res.json(passes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/:id', protect, async (req, res) => {
    try {
        const pass = await Pass.findById(req.params.id);
        if (pass && pass.userId.toString() === req.user._id.toString() || req.user.role === 'admin') {
            res.json(pass);
        } else {
            res.status(404).json({ message: 'Pass not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
