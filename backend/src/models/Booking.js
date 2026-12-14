const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            immutable: true
        },

        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Event',
            required: true,
            immutable: true
        },

        tickets: {
            type: Number,
            required: true,
            min: 1,
            max: 1000000,
            validate: Number.isInteger,
            immutable: true
        },

        ticketPrice: {
            type: Number,
            required: true,
            min: 0,
            immutable: true
        },

        totalPrice: {
            type: Number,
            required: true,
            min: 0,
            immutable: true
        },

        eventSnapshot: {
            eventCode: {
                type: String,
                required: true
            },
            name: {
                type: String,
                required: true
            },
            venue: {
                type: String,
                required: true
            },
            category: {
                type: String,
                required: true
            },
            date: {
                type: Date,
                required: true
            }
        },

        status: {
            type: String,
            enum: ['confirmed', 'cancelled'],
            default: 'confirmed'
        },

        cancelledAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

bookingSchema.index({
    user: 1,
    createdAt: -1,
    _id: -1
});

bookingSchema.index({
    event: 1,
    status: 1
});

module.exports = mongoose.model(
    'Booking',
    bookingSchema
);