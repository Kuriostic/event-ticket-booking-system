const express = require('express');

const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');

const {
    createEventSchema,
    updateEventSchema,
    addSeatsSchema
} = require('../validators/event.validator');

const {
    bookTicketsSchema
} = require('../validators/booking.validator');

const {
    validateEventId,
    createEvent,
    getEvents,
    updateEvent,
    addSeats,
    deleteEvent
} = require('../controllers/event.controller');

const {
    bookTickets
} = require('../controllers/booking.controller');

const router = express.Router();

router.use(authenticate);

router.get('/', getEvents);

router.get('/search', getEvents);

router.post(
    '/',
    authorize('admin'),
    validate(createEventSchema),
    createEvent
);

router.put(
    '/:id',
    authorize('admin'),
    validateEventId,
    validate(updateEventSchema),
    updateEvent
);

router.delete(
    '/:id',
    authorize('admin'),
    validateEventId,
    deleteEvent
);

router.post(
    '/:id/add-seats',
    authorize('admin'),
    validateEventId,
    validate(addSeatsSchema),
    addSeats
);

router.post(
    '/:id/book',
    validateEventId,
    validate(bookTicketsSchema),
    bookTickets
);

module.exports = router;