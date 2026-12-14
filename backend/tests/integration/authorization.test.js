const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const crypto = require('node:crypto');

const {
    MongoMemoryServer
} = require('mongodb-memory-server');

const User = require('../../src/models/User');
const authenticate = require('../../src/middleware/authenticate');
const authorize = require('../../src/middleware/authorize');

const secret = crypto.randomBytes(64).toString('hex');

let mongoServer;
let normalUser;
let adminUser;

const app = express();

const authMiddleware =
    typeof authenticate === 'function'
        ? authenticate
        : (req, res, next) => next();

const adminMiddleware =
    typeof authorize === 'function'
        ? authorize('admin')
        : (req, res, next) => next();

app.get('/protected', authMiddleware, (req, res) => {
    res.status(200).json({ success: true });
});

app.get(
    '/admin',
    authMiddleware,
    adminMiddleware,
    (req, res) => {
        res.status(200).json({ success: true });
    }
);

const createToken = (userId, options = {}) => {
    return jwt.sign(
        {},
        secret,
        {
            algorithm: 'HS256',
            subject: userId.toString(),
            issuer: 'event-ticket-booking',
            audience: 'event-ticket-booking-api',
            expiresIn: '1h',
            ...options
        }
    );
};

describe('Authentication and Authorization', () => {

    before(async () => {
        process.env.JWT_SECRET = secret;

        mongoServer = await MongoMemoryServer.create();

        await mongoose.connect(mongoServer.getUri());
        await User.init();

        normalUser = await User.create({
            name: 'Normal User',
            email: 'user@example.com',
            password: 'test-password-hash',
            role: 'user'
        });

        adminUser = await User.create({
            name: 'Admin User',
            email: 'admin@example.com',
            password: 'test-password-hash',
            role: 'admin'
        });
    });

    after(async () => {
        await mongoose.disconnect();

        if (mongoServer) {
            await mongoServer.stop();
        }
    });

    it('should reject requests without a token', async () => {
        const response = await request(app)
            .get('/protected');

        assert.equal(response.status, 401);
    });

    it('should reject invalid tokens', async () => {
        const response = await request(app)
            .get('/protected')
            .set('Authorization', 'Bearer invalid-token');

        assert.equal(response.status, 401);
    });

    it('should reject expired tokens', async () => {
        const token = createToken(normalUser._id, {
            expiresIn: -1
        });

        const response = await request(app)
            .get('/protected')
            .set('Authorization', `Bearer ${token}`);

        assert.equal(response.status, 401);
    });

    it('should reject tokens signed with a different secret', async () => {
        const token = jwt.sign(
            {},
            'incorrect-secret',
            {
                algorithm: 'HS256',
                subject: normalUser._id.toString(),
                issuer: 'event-ticket-booking',
                audience: 'event-ticket-booking-api',
                expiresIn: '1h'
            }
        );

        const response = await request(app)
            .get('/protected')
            .set('Authorization', `Bearer ${token}`);

        assert.equal(response.status, 401);
    });

    it('should allow authenticated users', async () => {
        const response = await request(app)
            .get('/protected')
            .set(
                'Authorization',
                `Bearer ${createToken(normalUser._id)}`
            );

        assert.equal(response.status, 200);
    });

    it('should prevent normal users from accessing admin routes', async () => {
        const response = await request(app)
            .get('/admin')
            .set(
                'Authorization',
                `Bearer ${createToken(normalUser._id)}`
            );

        assert.equal(response.status, 403);
    });

    it('should allow admins to access admin routes', async () => {
        const response = await request(app)
            .get('/admin')
            .set(
                'Authorization',
                `Bearer ${createToken(adminUser._id)}`
            );

        assert.equal(response.status, 200);
    });

    it('should reject tokens belonging to nonexistent users', async () => {
        const id = new mongoose.Types.ObjectId();

        const response = await request(app)
            .get('/protected')
            .set(
                'Authorization',
                `Bearer ${createToken(id)}`
            );

        assert.equal(response.status, 401);
    });

    it('should reject tokens with an incorrect audience', async () => {
        const token = createToken(normalUser._id, {
            audience: 'different-api'
        });

        const response = await request(app)
            .get('/protected')
            .set('Authorization', `Bearer ${token}`);

        assert.equal(response.status, 401);
    });
});