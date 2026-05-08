import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import dotenv from 'dotenv';
dotenv.config();

mongoose.connect(process.env.MONGO_URI)
.then(async () => {
    console.log('Connected to MongoDB');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);
    
    await User.create({
        name: 'Super Admin',
        email: 'admin@smartpass.com',
        phone: '1234567890',
        password: hashedPassword,
        role: 'admin'
    });
    console.log('Admin user created successfully.');
    process.exit(0);
})
.catch(err => {
    console.error(err);
    process.exit(1);
});
