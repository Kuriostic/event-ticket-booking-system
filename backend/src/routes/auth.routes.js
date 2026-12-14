const express = require('express');
const { rateLimit } = require('express-rate-limit');

const {
    register,
    login
} = require('../controllers/auth.controller');

const {
    registerSchema,
    loginSchema
} = require('../validators/auth.validator');

const validate = require('../middleware/validate');

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many attempts. Try again later.'
    }
});

router.post(
    '/register',
    authLimiter,
    validate(registerSchema),
    register
);

router.post(
    '/login',
    authLimiter,
    validate(loginSchema),
    login
);

module.exports = router;