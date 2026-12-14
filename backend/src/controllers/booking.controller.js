const mongoose = require('mongoose');

const bookingService = require('../services/booking.service');

const {
    bookingQuerySchema,
    cancelBookingSchema
} = require('../validators/booking.validator');

const publicBooking = (booking) => ({
    id: booking._id.toString(),

    eventId: booking.event.toString(),

    event: booking.eventSnapshot,

    tickets: booking.tickets,

    ticketPrice: booking.ticketPrice,

    totalPrice: booking.totalPrice,

    status: booking.status,

    bookedAt: booking.createdAt,

    cancelledAt: booking.cancelledAt
});

const validateBookingId = (req, res, next) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid booking ID'
        });
    }

    return next();
};

const handleBookingError = (
    error,
    res,
    next
) => {
    if (error instanceof bookingService.BookingError) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message
        });
    }

    return next(error);
};

const bookTickets = async (req, res, next) => {
    try {
        const booking = await bookingService.bookTickets(
            req.params.id,
            req.user.id,
            req.validatedBody.tickets
        );

        return res.status(201).json({
            success: true,
            message: 'Tickets booked successfully',
            booking: publicBooking(booking)
        });

    } catch (error) {
        return handleBookingError(error, res, next);
    }
};

const getMyBookings = async (req, res, next) => {
    try {
        const result = bookingQuerySchema.safeParse(
            req.query
        );

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid pagination parameters'
            });
        }

        const data = await bookingService.getMyBookings(
            req.user.id,
            result.data
        );

        return res.status(200).json({
            success: true,

            bookings: data.bookings.map(publicBooking),

            pagination: data.pagination
        });

    } catch (error) {
        return next(error);
    }
};

const cancelBooking = async (req, res, next) => {
    try {
        const result = cancelBookingSchema.safeParse(
            req.body === undefined ? {} : req.body
        );

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid cancellation request'
            });
        }

        const booking = await bookingService.cancelBooking(
            req.params.id,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
            booking: publicBooking(booking)
        });

    } catch (error) {
        return handleBookingError(error, res, next);
    }
};

module.exports = {
    validateBookingId,
    bookTickets,
    getMyBookings,
    cancelBooking
};