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
    MongoMemoryServer
} = require('mongodb-memory-server');

const app = require('../../src/app');
const User = require('../../src/models/User');

const secret = crypto.randomBytes(64).toString('hex');

let mongoServer;
let adminToken;
let userToken;
let eventId;

const futureDate = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
).toISOString();

const eventData = {
    eventCode: 'TECH-001',
    name: 'Technology Conference',
    venue: 'New Delhi',
    category: 'Technology',
    date: futureDate,
    price: 500,
    availableSeats: 100
};

const createToken = (userId) => {
    return jwt.sign({}, secret, {
        algorithm: 'HS256',
        subject: userId.toString(),
        issuer: 'event-ticket-booking',
        audience: 'event-ticket-booking-api',
        expiresIn: '1h'
    });
};

describe('Event Management API', () => {

    before(async () => {
        process.env.JWT_SECRET = secret;

        mongoServer = await MongoMemoryServer.create();

        await mongoose.connect(mongoServer.getUri());

        await User.init();

        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@example.com',
            password: 'test-password-hash',
            role: 'admin'
        });

        const user = await User.create({
            name: 'Normal User',
            email: 'user@example.com',
            password: 'test-password-hash',
            role: 'user'
        });

        adminToken = createToken(admin._id);
        userToken = createToken(user._id);
    });

    after(async () => {
        await mongoose.disconnect();

        if (mongoServer) {
            await mongoServer.stop();
        }
    });

    it('should reject unauthenticated event creation', async () => {
        const response = await request(app)
            .post('/api/events')
            .send(eventData);

        assert.equal(response.status, 401);
    });

    it('should prevent normal users from creating events', async () => {
        const response = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${userToken}`)
            .send(eventData);

        assert.equal(response.status, 403);
    });

    it('should allow an admin to create an event', async () => {
        const response = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send(eventData);

        assert.equal(response.status, 201);
        assert.equal(response.body.event.name, eventData.name);
        assert.equal(response.body.event.availableSeats, 100);
        assert.ok(response.body.event.id);

        eventId = response.body.event.id;
    });

    it('should reject duplicate event codes', async () => {
        const response = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send(eventData);

        assert.equal(response.status, 409);
    });

    it('should reject negative ticket prices', async () => {
        const response = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                ...eventData,
                eventCode: 'TECH-002',
                price: -500
            });

        assert.equal(response.status, 400);
    });

    it('should reject negative available seats', async () => {
        const response = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                ...eventData,
                eventCode: 'TECH-003',
                availableSeats: -10
            });

        assert.equal(response.status, 400);
    });

    it('should reject fractional seat quantities', async () => {
        const response = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                ...eventData,
                eventCode: 'TECH-004',
                availableSeats: 10.5
            });

        assert.equal(response.status, 400);
    });

    it('should reject events scheduled in the past', async () => {
        const response = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                ...eventData,
                eventCode: 'TECH-005',
                date: '2000-01-01T10:00:00.000Z'
            });

        assert.equal(response.status, 400);
    });

    it('should reject unauthenticated event listing', async () => {
        const response = await request(app)
            .get('/api/events');

        assert.equal(response.status, 401);
    });

    it('should list upcoming events', async () => {
        const response = await request(app)
            .get('/api/events')
            .set('Authorization', `Bearer ${userToken}`);

        assert.equal(response.status, 200);
        assert.ok(Array.isArray(response.body.events));

        assert.ok(
            response.body.events.some(
                event => event.eventCode === 'TECH-001'
            )
        );
    });

    it('should search events by name', async () => {
        const response = await request(app)
            .get('/api/events/search')
            .query({ name: 'Technology' })
            .set('Authorization', `Bearer ${userToken}`);

        assert.equal(response.status, 200);
        assert.ok(response.body.events.length > 0);

        assert.ok(
            response.body.events.every(
                event => event.name.includes('Technology')
            )
        );
    });

    it('should filter events by category', async () => {
        const response = await request(app)
            .get('/api/events/search')
            .query({ category: 'Technology' })
            .set('Authorization', `Bearer ${userToken}`);

        assert.equal(response.status, 200);
        assert.ok(response.body.events.length > 0);

        assert.ok(
            response.body.events.every(
                event => event.category === 'Technology'
            )
        );
    });

    it('should filter events by price range', async () => {
        const response = await request(app)
            .get('/api/events/search')
            .query({
                minPrice: 100,
                maxPrice: 1000
            })
            .set('Authorization', `Bearer ${userToken}`);

        assert.equal(response.status, 200);
        assert.ok(response.body.events.length > 0);

        assert.ok(
            response.body.events.every(
                event => event.price >= 100 &&
                         event.price <= 1000
            )
        );
    });

    it('should reject invalid price ranges', async () => {
        const response = await request(app)
            .get('/api/events/search')
            .query({
                minPrice: 1000,
                maxPrice: 100
            })
            .set('Authorization', `Bearer ${userToken}`);

        assert.equal(response.status, 400);
    });

    it('should prevent normal users from updating events', async () => {
        const response = await request(app)
            .put(`/api/events/${eventId}`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ name: 'Unauthorized Update' });

        assert.equal(response.status, 403);
    });

    it('should allow admins to update events', async () => {
        const response = await request(app)
            .put(`/api/events/${eventId}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                name: 'Advanced Technology Conference'
            });

        assert.equal(response.status, 200);

        assert.equal(
            response.body.event.name,
            'Advanced Technology Conference'
        );
    });

    it('should prevent normal users from adding seats', async () => {
        const response = await request(app)
            .post(`/api/events/${eventId}/add-seats`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ seats: 50 });

        assert.equal(response.status, 403);
    });

    it('should reject negative seat additions', async () => {
        const response = await request(app)
            .post(`/api/events/${eventId}/add-seats`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ seats: -50 });

        assert.equal(response.status, 400);
    });

    it('should allow admins to add seats', async () => {
        const response = await request(app)
            .post(`/api/events/${eventId}/add-seats`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ seats: 50 });

        assert.equal(response.status, 200);

        assert.equal(
            response.body.event.availableSeats,
            150
        );
    });

    it('should reject invalid event IDs', async () => {
        const response = await request(app)
            .put('/api/events/invalid-id')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ name: 'Updated Event' });

        assert.equal(response.status, 400);
    });

    it('should prevent normal users from deleting events', async () => {
        const response = await request(app)
            .delete(`/api/events/${eventId}`)
            .set('Authorization', `Bearer ${userToken}`);

        assert.equal(response.status, 403);
    });

    it('should allow admins to delete events', async () => {
        const response = await request(app)
            .delete(`/api/events/${eventId}`)
            .set('Authorization', `Bearer ${adminToken}`);

        assert.equal(response.status, 200);
    });
});