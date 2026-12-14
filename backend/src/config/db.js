const mongoose = require('mongoose');

const User = require('../models/User');
const Event = require('../models/Event');
const Booking = require('../models/Booking');

const connectDB = async () => {
    if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI is required');
    }

    await mongoose.connect(
        process.env.MONGODB_URI,
        {
            serverSelectionTimeoutMS: 15000
        }
    );

    await Promise.all([
        User.init(),
        Event.init(),
        Booking.init()
    ]);

    console.log('MongoDB connected successfully');
};

module.exports = connectDB;