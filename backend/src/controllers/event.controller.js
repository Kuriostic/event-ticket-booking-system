const mongoose = require('mongoose');
const Event = require('../models/Event');
const eventService = require('../services/event.service');

const {
    searchEventSchema
} = require('../validators/event.validator');

const publicEvent = (event) => ({
    id: event._id.toString(),
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    date: event.date,
    price: event.price,
    availableSeats: event.availableSeats,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt
});

const validateEventId = (req, res, next) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid event ID'
        });
    }

    next();
};

const handleEventError = (error, res, next) => {
    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: 'Event code already exists'
        });
    }

    if (error.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            message: 'Invalid event data'
        });
    }

    return next(error);
};

const unavailableEvent = async (id, res) => {
    const exists = await Event.exists({
        _id: id,
        deletedAt: null
    });

    if (!exists) {
        return res.status(404).json({
            success: false,
            message: 'Event not found'
        });
    }

    return res.status(409).json({
        success: false,
        message: 'Operation conflicts with event status, bookings or capacity'
    });
};

const createEvent = async (req, res, next) => {
    try {
        const event = await eventService.createEvent(
            req.validatedBody
        );

        return res.status(201).json({
            success: true,
            message: 'Event created successfully',
            event: publicEvent(event)
        });

    } catch (error) {
        return handleEventError(error, res, next);
    }
};

const getEvents = async (req, res, next) => {
    try {
        const result = searchEventSchema.safeParse(req.query);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: 'Invalid search parameters',
                errors: result.error.issues.map(issue => ({
                    field: issue.path.join('.'),
                    message: issue.message
                }))
            });
        }

        const data = await eventService.searchEvents(
            result.data
        );

        return res.status(200).json({
            success: true,
            events: data.events.map(publicEvent),
            pagination: data.pagination
        });

    } catch (error) {
        next(error);
    }
};

const updateEvent = async (req, res, next) => {
    try {
        const event = await eventService.updateEvent(
            req.params.id,
            req.validatedBody
        );

        if (!event) {
            return await unavailableEvent(req.params.id, res);
        }

        return res.status(200).json({
            success: true,
            message: 'Event updated successfully',
            event: publicEvent(event)
        });

    } catch (error) {
        return handleEventError(error, res, next);
    }
};

const addSeats = async (req, res, next) => {
    try {
        const event = await eventService.addSeats(
            req.params.id,
            req.validatedBody.seats
        );

        if (!event) {
            return await unavailableEvent(req.params.id, res);
        }

        return res.status(200).json({
            success: true,
            message: 'Seats added successfully',
            event: publicEvent(event)
        });

    } catch (error) {
        next(error);
    }
};

const deleteEvent = async (req, res, next) => {
    try {
        const event = await eventService.deleteEvent(
            req.params.id
        );

        if (!event) {
            return await unavailableEvent(req.params.id, res);
        }

        return res.status(200).json({
            success: true,
            message: 'Event deleted successfully'
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    validateEventId,
    createEvent,
    getEvents,
    updateEvent,
    addSeats,
    deleteEvent
};
