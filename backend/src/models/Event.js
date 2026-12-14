const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
    {
        eventCode: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true,
            maxlength: 50
        },

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        venue: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },

        category: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        date: {
            type: Date,
            required: true
        },

        price: {
            type: Number,
            required: true,
            min: 0,
            max: 1000000
        },

        availableSeats: {
            type: Number,
            required: true,
            min: 0,
            max: 1000000,
            validate: Number.isInteger
        },

        bookedSeats: {
            type: Number,
            default: 0,
            min: 0,
            max: 1000000,
            validate: Number.isInteger
        },

        deletedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

eventSchema.index({ deletedAt: 1, date: 1 });
eventSchema.index({ category: 1, date: 1 });
eventSchema.index({ price: 1 });

module.exports = mongoose.model('Event', eventSchema);