const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const authRoutes = require('./routes/auth.routes');
const eventRoutes = require('./routes/event.routes');
const bookingRoutes = require('./routes/booking.routes');

const errorHandler = require('./middleware/errorHandler');

const app = express();

app.disable('x-powered-by');

app.use(helmet());

app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',

    methods: [
        'GET',
        'POST',
        'PUT',
        'DELETE'
    ],

    allowedHeaders: [
        'Content-Type',
        'Authorization'
    ]
}));

app.use(express.json({
    limit: '16kb'
}));

app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Event Ticket Booking API is running'
    });
});

app.use('/api/auth', authRoutes);

app.use('/api/events', eventRoutes);

app.use('/api/bookings', bookingRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

app.use(errorHandler);

module.exports = app;