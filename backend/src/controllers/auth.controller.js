const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const SALT_ROUNDS = 12;

const dummyHash = bcrypt.hashSync(
    'dummy-password-not-for-authentication',
    SALT_ROUNDS
);

const generateToken = (userId) => {
    return jwt.sign(
        {},
        process.env.JWT_SECRET,
        {
            algorithm: 'HS256',
            subject: userId.toString(),
            expiresIn: process.env.JWT_EXPIRES_IN || '1h',
            issuer: 'event-ticket-booking',
            audience: 'event-ticket-booking-api'
        }
    );
};

const publicUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
});

const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.validatedBody;

        const hashedPassword = await bcrypt.hash(
            password,
            SALT_ROUNDS
        );

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'user'
        });

        return res.status(201).json({
            success: true,
            message: 'Registration successful',
            user: publicUser(user)
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Unable to register with this email'
            });
        }

        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.validatedBody;

        const user = await User.findOne({ email })
            .select('+password');

        const passwordMatches = await bcrypt.compare(
            password,
            user ? user.password : dummyHash
        );

        if (!user || !passwordMatches) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const token = generateToken(user._id);

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: publicUser(user)
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login
};