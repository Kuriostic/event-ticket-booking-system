const express = require('express');

const authenticate = require('../middleware/authenticate');

const {
    validateBookingId,
    getMyBookings,
    cancelBooking
} = require('../controllers/booking.controller');

const router = express.Router();

router.use(authenticate);

router.get(
    '/me',
    getMyBookings
);

router.post(
    '/:id/cancel',
    validateBookingId,
    cancelBooking
);

module.exports = router;