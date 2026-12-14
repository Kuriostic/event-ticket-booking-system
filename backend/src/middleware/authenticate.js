const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

const unauthorized = (res) => {
    return res.status(401).json({
        success: false,
        message: 'Invalid or missing authentication token'
    });
};

const authenticate = async (req, res, next) => {
    const authorization = req.headers.authorization;

    if (typeof authorization !== 'string') {
        return unauthorized(res);
    }

    const match = authorization.match(
        /^Bearer ([^\s]+)$/i
    );

    if (!match) {
        return unauthorized(res);
    }

    const token = match[1];

    let decoded;

    try {
        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256'],
                issuer: 'event-ticket-booking',
                audience: 'event-ticket-booking-api'
            }
        );

    } catch (error) {
        return unauthorized(res);
    }

    if (
        !decoded ||
        typeof decoded.sub !== 'string' ||
        !mongoose.isObjectIdOrHexString(decoded.sub) ||
        !Number.isFinite(decoded.exp)
    ) {
        return unauthorized(res);
    }

    try {
        const user = await User.findById(decoded.sub)
            .select('_id name email role')
            .lean();

        if (!user) {
            return unauthorized(res);
        }

        req.user = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role
        };

        return next();

    } catch (error) {
        return next(error);
    }
};

module.exports = authenticate;