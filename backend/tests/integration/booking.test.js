const Booking = require('../../src/models/Booking');
const {
    describe,
    it,
    before,
    after
} = require('node:test');

const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const crypto = require('node:crypto');
const request = require('supertest');

const {
    MongoMemoryReplSet
} = require('mongodb-memory-server');

const app = require('../../src/app');
const User = require('../../src/models/User');
const Event = require('../../src/models/Event');

const secret = crypto.randomBytes(64).toString('hex');

let mongoServer;
let userToken;
let secondUserToken;
let adminToken;
let eventId;
let bookingId;
let pastEventId;
let limitedEventId;

const createToken = (userId) => {
    return jwt.sign({}, secret, {
        algorithm: 'HS256',
        subject: userId.toString(),
        issuer: 'event-ticket-booking',
        audience: 'event-ticket-booking-api',
        expiresIn: '1h'
    });
};

const createEvent = async (code, seats, date) => {
    return Event.create({
        eventCode: code,
        name: 'Technology Conference',
        venue: 'New Delhi',
        category: 'Technology',
        date,
        price: 500,
        availableSeats: seats
    });
};

const book = (id, token, body) => {
    return request(app)
        .post(`/api/events/${id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send(body);
};

const cancel = (id, token) => {
    return request(app)
        .post(`/api/bookings/${id}/cancel`)
        .set('Authorization', `Bearer ${token}`);
};

describe('Ticket Booking and Cancellation API', () => {

    before(async () => {
        process.env.JWT_SECRET = secret;

        mongoServer = await MongoMemoryReplSet.create({
            replSet: {
                count: 1,
                storageEngine: 'wiredTiger'
            }
        });

        await mongoose.connect(mongoServer.getUri());

        await Promise.all([
    User.init(),
    Event.init(),
    Booking.init()
]);
        const user = await User.create({
            name: 'First User',
            email: 'first@example.com',
            password: 'test-password-hash',
            role: 'user'
        });

        const secondUser = await User.create({
            name: 'Second User',
            email: 'second@example.com',
            password: 'test-password-hash',
            role: 'user'
        });

        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@example.com',
            password: 'test-password-hash',
            role: 'admin'
        });

        userToken = createToken(user._id);
        secondUserToken = createToken(secondUser._id);
        adminToken = createToken(admin._id);

        const futureDate = new Date(
            Date.now() + 7 * 24 * 60 * 60 * 1000
        );

        const event = await createEvent(
            'BOOK-001',
            10,
            futureDate
        );

        const pastEvent = await createEvent(
            'BOOK-002',
            10,
            new Date('2000-01-01T10:00:00.000Z')
        );

        const limitedEvent = await createEvent(
            'BOOK-003',
            5,
            futureDate
        );

        eventId = event._id.toString();
        pastEventId = pastEvent._id.toString();
        limitedEventId = limitedEvent._id.toString();
    });

    after(async () => {
        await mongoose.disconnect();

        if (mongoServer) {
            await mongoServer.stop();
        }
    });

    it('should reject unauthenticated bookings', async () => {
        const response = await request(app)
            .post(`/api/events/${eventId}/book`)
            .send({ tickets: 2 });

        assert.equal(response.status, 401);
    });

    it('should reject zero tickets', async () => {
        const response = await book(
            eventId,
            userToken,
            { tickets: 0 }
        );

        assert.equal(response.status, 400);
    });

    it('should reject negative ticket quantities', async () => {
        const response = await book(
            eventId,
            userToken,
            { tickets: -2 }
        );

        assert.equal(response.status, 400);
    });

    it('should reject fractional ticket quantities', async () => {
        const response = await book(
            eventId,
            userToken,
            { tickets: 1.5 }
        );

        assert.equal(response.status, 400);
    });

    it('should reject string ticket quantities', async () => {
        const response = await book(
            eventId,
            userToken,
            { tickets: '2' }
        );

        assert.equal(response.status, 400);
    });

    it('should reject client-side price manipulation', async () => {
        const response = await book(
            eventId,
            userToken,
            {
                tickets: 2,
                totalPrice: 1
            }
        );

        assert.equal(response.status, 400);
    });

    it('should reject invalid event IDs', async () => {
        const response = await book(
            'invalid-id',
            userToken,
            { tickets: 2 }
        );

        assert.equal(response.status, 400);
    });

    it('should reject nonexistent events', async () => {
        const response = await book(
            new mongoose.Types.ObjectId().toString(),
            userToken,
            { tickets: 2 }
        );

        assert.equal(response.status, 404);
    });

    it('should reject bookings for past events', async () => {
        const response = await book(
            pastEventId,
            userToken,
            { tickets: 2 }
        );

        assert.equal(response.status, 409);
    });

    it('should reject bookings exceeding available seats', async () => {
        const response = await book(
            eventId,
            userToken,
            { tickets: 11 }
        );

        assert.equal(response.status, 409);
    });

    it('should successfully book available tickets', async () => {
        const response = await book(
            eventId,
            userToken,
            { tickets: 2 }
        );

        assert.equal(response.status, 201);
        assert.equal(response.body.booking.tickets, 2);
        assert.equal(response.body.booking.totalPrice, 1000);
        assert.equal(response.body.booking.status, 'confirmed');

        assert.ok(response.body.booking.id);

        bookingId = response.body.booking.id;
    });

    it('should deduct seats after successful booking', async () => {
        const event = await Event.findById(eventId);

        assert.equal(event.availableSeats, 8);
        assert.equal(event.bookedSeats, 2);
    });

    it('should reject unauthenticated booking history requests', async () => {
        const response = await request(app)
            .get('/api/bookings/me');

        assert.equal(response.status, 401);
    });

    it('should return the authenticated users bookings', async () => {
        const response = await request(app)
            .get('/api/bookings/me')
            .set('Authorization', `Bearer ${userToken}`);

        assert.equal(response.status, 200);
        assert.ok(Array.isArray(response.body.bookings));

        assert.ok(
            response.body.bookings.some(
                booking => booking.id === bookingId
            )
        );
    });

    it('should not expose another users bookings', async () => {
        const response = await request(app)
            .get('/api/bookings/me')
            .set('Authorization', `Bearer ${secondUserToken}`);

        assert.equal(response.status, 200);
        assert.equal(response.body.bookings.length, 0);
    });

    it('should prevent deletion of events with confirmed bookings', async () => {
        const response = await request(app)
            .delete(`/api/events/${eventId}`)
            .set('Authorization', `Bearer ${adminToken}`);

        assert.equal(response.status, 409);
    });

    it('should prevent cancellation by another user', async () => {
        const response = await cancel(
            bookingId,
            secondUserToken
        );

        assert.equal(response.status, 404);
    });

    it('should allow the booking owner to cancel', async () => {
        const response = await cancel(
            bookingId,
            userToken
        );

        assert.equal(response.status, 200);
        assert.equal(
            response.body.booking.status,
            'cancelled'
        );
    });

    it('should restore seats after cancellation', async () => {
        const event = await Event.findById(eventId);

        assert.equal(event.availableSeats, 10);
        assert.equal(event.bookedSeats, 0);
    });

    it('should prevent duplicate cancellations', async () => {
        const response = await cancel(
            bookingId,
            userToken
        );

        assert.equal(response.status, 409);

        const event = await Event.findById(eventId);

        assert.equal(event.availableSeats, 10);
    });

    it('should prevent concurrent overbooking', async () => {
        const responses = await Promise.all([
            book(
                limitedEventId,
                userToken,
                { tickets: 4 }
            ),
            book(
                limitedEventId,
                secondUserToken,
                { tickets: 4 }
            )
        ]);

        const statuses = responses
            .map(response => response.status)
            .sort((a, b) => a - b);

        assert.deepEqual(statuses, [201, 409]);

        const event = await Event.findById(limitedEventId);

        assert.equal(event.availableSeats, 1);
        assert.equal(event.bookedSeats, 4);
    });

    it('should prevent cancellation after the event starts', async () => {
        const event = await createEvent(
            'BOOK-004',
            10,
            new Date(Date.now() + 86400000)
        );

        const bookingResponse = await book(
            event._id.toString(),
            userToken,
            { tickets: 2 }
        );

        assert.equal(bookingResponse.status, 201);

        await Event.updateOne(
            { _id: event._id },
            {
                $set: {
                    date: new Date(Date.now() - 60000)
                }
            }
        );

        const response = await cancel(
            bookingResponse.body.booking.id,
            userToken
        );

        assert.equal(response.status, 409);

        const updatedEvent = await Event.findById(event._id);

        assert.equal(updatedEvent.availableSeats, 8);
    });
});