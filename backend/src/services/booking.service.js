const mongoose = require('mongoose');

const Event = require('../models/Event');
const Booking = require('../models/Booking');

class BookingError extends Error {
    constructor(statusCode, message) {
        super(message);

        this.name = 'BookingError';
        this.statusCode = statusCode;
    }
}

const bookTickets = async (
    eventId,
    userId,
    tickets
) => {
    const session = await mongoose.startSession();

    let booking;

    try {
        await session.withTransaction(async () => {
            const now = new Date();

            const event = await Event.findOneAndUpdate(
                {
                    _id: eventId,
                    deletedAt: null,

                    date: {
                        $gt: now
                    },

                    availableSeats: {
                        $gte: tickets
                    }
                },
                {
                    $inc: {
                        availableSeats: -tickets,
                        bookedSeats: tickets
                    }
                },
                {
                    session,
                    returnDocument: 'after'
                }
            );

            if (!event) {
                const existingEvent = await Event.findOne({
                    _id: eventId,
                    deletedAt: null
                }).session(session);

                if (!existingEvent) {
                    throw new BookingError(
                        404,
                        'Event not found'
                    );
                }

                if (existingEvent.date <= now) {
                    throw new BookingError(
                        409,
                        'This event has already started'
                    );
                }

                throw new BookingError(
                    409,
                    'Insufficient available seats'
                );
            }

            // Calculate using integer paise to avoid
            // floating-point currency calculation errors.
            const priceInPaise = Math.round(
                event.price * 100
            );

            const totalInPaise =
                priceInPaise * tickets;

            if (!Number.isSafeInteger(totalInPaise)) {
                throw new BookingError(
                    400,
                    'Invalid booking amount'
                );
            }

            const bookings = await Booking.create(
                [
                    {
                        user: userId,
                        event: event._id,
                        tickets,

                        ticketPrice: priceInPaise / 100,

                        totalPrice: totalInPaise / 100,

                        eventSnapshot: {
                            eventCode: event.eventCode,
                            name: event.name,
                            venue: event.venue,
                            category: event.category,
                            date: event.date
                        },

                        status: 'confirmed'
                    }
                ],
                {
                    session
                }
            );

            booking = bookings[0];

        }, {
            readPreference: 'primary',

            readConcern: {
                level: 'snapshot'
            },

            writeConcern: {
                w: 'majority'
            }
        });

        return booking;

    } finally {
        await session.endSession();
    }
};

const getMyBookings = async (
    userId,
    filters = {}
) => {
    const page = filters.page || 1;
    const limit = filters.limit || 50;

    const query = {
        user: userId
    };

    const [bookings, total] = await Promise.all([
        Booking.find(query)
            .sort({
                createdAt: -1,
                _id: -1
            })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),

        Booking.countDocuments(query)
    ]);

    return {
        bookings,

        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
};

const cancelBooking = async (
    bookingId,
    userId
) => {
    const session = await mongoose.startSession();

    let cancelledBooking;

    try {
        await session.withTransaction(async () => {
            const now = new Date();

            const booking = await Booking.findOne({
                _id: bookingId,
                user: userId
            }).session(session);

            if (!booking) {
                throw new BookingError(
                    404,
                    'Booking not found'
                );
            }

            if (booking.status !== 'confirmed') {
                throw new BookingError(
                    409,
                    'Booking is already cancelled'
                );
            }

            const event = await Event.findOneAndUpdate(
                {
                    _id: booking.event,

                    deletedAt: null,

                    date: {
                        $gt: now
                    },

                    bookedSeats: {
                        $gte: booking.tickets
                    }
                },
                {
                    $inc: {
                        availableSeats: booking.tickets,
                        bookedSeats: -booking.tickets
                    }
                },
                {
                    session,
                    returnDocument: 'after'
                }
            );

            if (!event) {
                throw new BookingError(
                    409,
                    'Booking cannot be cancelled because of event status or inventory'
                );
            }

            cancelledBooking =
                await Booking.findOneAndUpdate(
                    {
                        _id: bookingId,
                        user: userId,
                        status: 'confirmed'
                    },
                    {
                        $set: {
                            status: 'cancelled',
                            cancelledAt: now
                        }
                    },
                    {
                        session,
                        returnDocument: 'after',
                        runValidators: true
                    }
                );

            if (!cancelledBooking) {
                throw new BookingError(
                    409,
                    'Booking is already cancelled'
                );
            }

        }, {
            readPreference: 'primary',

            readConcern: {
                level: 'snapshot'
            },

            writeConcern: {
                w: 'majority'
            }
        });

        return cancelledBooking;

    } finally {
        await session.endSession();
    }
};

module.exports = {
    BookingError,
    bookTickets,
    getMyBookings,
    cancelBooking
};