const Event = require('../models/Event');

const MAX_SEATS = 1000000;

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

const createEvent = async (data) => {
    await Event.init();

    return Event.create(data);
};

const searchEvents = async (filters = {}) => {
    const now = new Date();

    const query = {
        deletedAt: null,
        date: { $gt: now }
    };

    if (filters.name) {
        query.name = {
            $regex: escapeRegex(filters.name),
            $options: 'i'
        };
    }

    if (filters.venue) {
        query.venue = {
            $regex: escapeRegex(filters.venue),
            $options: 'i'
        };
    }

    if (filters.category) {
        query.category = {
            $regex: `^${escapeRegex(filters.category)}$`,
            $options: 'i'
        };
    }

    if (filters.startDate) {
        query.date.$gte = new Date(filters.startDate);
    }

    if (filters.endDate) {
        query.date.$lte = new Date(filters.endDate);
    }

    if (
        filters.minPrice !== undefined ||
        filters.maxPrice !== undefined
    ) {
        query.price = {};

        if (filters.minPrice !== undefined) {
            query.price.$gte = filters.minPrice;
        }

        if (filters.maxPrice !== undefined) {
            query.price.$lte = filters.maxPrice;
        }
    }

    const page = filters.page || 1;
    const limit = filters.limit || 50;

    const [events, total] = await Promise.all([
        Event.find(query)
            .sort({ date: 1, _id: 1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),

        Event.countDocuments(query)
    ]);

    return {
        events,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
};

const updateEvent = async (id, data) => {
    const filter = {
        _id: id,
        deletedAt: null,
        date: { $gt: new Date() }
    };

    // Prevent changes to important event details
    // when confirmed bookings already exist.
    const protectedFields = [
        'date',
        'venue',
        'eventCode',
        'name'
    ];

    if (
        protectedFields.some(
            field => Object.hasOwn(data, field)
        )
    ) {
        filter.bookedSeats = 0;
    }

    return Event.findOneAndUpdate(
        filter,
        { $set: data },
        {
            returnDocument: 'after',
            runValidators: true
        }
    );
};

const addSeats = async (id, seats) => {
    return Event.findOneAndUpdate(
        {
            _id: id,
            deletedAt: null,
            date: { $gt: new Date() },

            $expr: {
                $lte: [
                    {
                        $add: [
                            '$availableSeats',
                            '$bookedSeats',
                            seats
                        ]
                    },
                    MAX_SEATS
                ]
            }
        },
        {
            $inc: { availableSeats: seats }
        },
        {
            returnDocument: 'after',
            runValidators: true
        }
    );
};

const deleteEvent = async (id) => {
    return Event.findOneAndUpdate(
        {
            _id: id,
            deletedAt: null,
            bookedSeats: 0
        },
        {
            $set: {
                deletedAt: new Date()
            }
        },
        {
           returnDocument: 'after'
        }
    );
};

module.exports = {
    createEvent,
    searchEvents,
    updateEvent,
    addSeats,
    deleteEvent
};