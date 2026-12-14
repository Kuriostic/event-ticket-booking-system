const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../../src/app');

describe('Authentication API', () => {
    it('should reject registration with missing fields', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({});

        assert.equal(response.status, 400);
    });

    it('should reject an invalid email address', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Test User',
                email: 'invalid-email',
                password: 'StrongPassword123!'
            });

        assert.equal(response.status, 400);
    });

    it('should reject a weak password', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Test User',
                email: 'test@example.com',
                password: '123'
            });

        assert.equal(response.status, 400);
    });

    it('should reject attempts to register as an admin', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Test User',
                email: 'test@example.com',
                password: 'StrongPassword123!',
                role: 'admin'
            });

        assert.equal(response.status, 400);
    });

    it('should reject login with missing credentials', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({});

        assert.equal(response.status, 400);
    });
});