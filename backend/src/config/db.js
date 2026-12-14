const mongoose = require('mongoose');
const User = require('../models/User');

const connectDB = async () => {
    if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI is required');
    }

    await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 15000
    });

    await User.init();

    console.log('MongoDB connected successfully');
};

module.exports = connectDB;