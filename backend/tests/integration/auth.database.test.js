const {
    describe,
    it,
    before,
    after
} = require('node:test');

const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../../src/app');
const User = require('../../src/models/User');

let mongoServer;

const testSecret = require('node:crypto')
    .randomBytes(64)
    .toString('hex');

const testUser = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'StrongPassword123!'
};

describe('Authentication Database Integration', () => {

    before(async () => {
        process.env.JWT_SECRET = testSecret;
        process.env.JWT_EXPIRES_IN = '1h';

        mongoServer = await MongoMemoryServer.create();

        await mongoose.connect(mongoServer.getUri());

        await User.init();

        await request(app)
            .post('/api/auth/register')
            .send(testUser)
            .expect(201);
    });

    after(async () => {
        await mongoose.disconnect();

        if (mongoServer) {
            await mongoServer.stop();
        }
    });

    it('should register a new user successfully', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                ...testUser,
                email: 'new@example.com'
            });

        assert.equal(response.status, 201);
        assert.equal(response.body.user.role, 'user');
        assert.equal(response.body.user.password, undefined);
    });

    it('should store a hashed password', async () => {
        const user = await User.findOne({
            email: testUser.email
        }).select('+password');

        assert.ok(user);
        assert.notEqual(user.password, testUser.password);

        assert.equal(
            await bcrypt.compare(
                testUser.password,
                user.password
            ),
            true
        );
    });

    it('should reject duplicate email registration', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send(testUser);

        assert.equal(response.status, 409);
    });

    it('should login with correct credentials', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: testUser.email,
                password: testUser.password
            });

        assert.equal(response.status, 200);
        assert.ok(response.body.token);
        assert.equal(response.body.user.password, undefined);
    });

    it('should reject an incorrect password', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: testUser.email,
                password: 'IncorrectPassword123!'
            });

        assert.equal(response.status, 401);
    });

    it('should reject an unregistered email', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'unknown@example.com',
                password: testUser.password
            });

        assert.equal(response.status, 401);
    });

    it('should generate a valid signed JWT', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: testUser.email,
                password: testUser.password
            });

        assert.equal(response.status, 200);

        const decoded = jwt.verify(
            response.body.token,
            testSecret,
            {
                algorithms: ['HS256'],
                issuer: 'event-ticket-booking',
                audience: 'event-ticket-booking-api'
            }
        );

        assert.equal(
            decoded.sub,
            response.body.user.id
        );

        assert.ok(decoded.exp > decoded.iat);
    });

    it('should reject NoSQL injection attempts', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: { $ne: null },
                password: { $ne: null }
            });

        assert.equal(response.status, 400);
    });
});