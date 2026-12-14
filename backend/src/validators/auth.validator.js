const { z } = require('zod');

const emailSchema = z.string()
    .trim()
    .email()
    .max(254)
    .toLowerCase();

const registerSchema = z.object({
    name: z.string().trim().min(2).max(100),

    email: emailSchema,

    password: z.string()
        .min(12)
        .max(72)
        .refine(
            value => Buffer.byteLength(value, 'utf8') <= 72,
            'Password exceeds bcrypt byte limit'
        )
}).strict();

const loginSchema = z.object({
    email: emailSchema,

    password: z.string()
        .min(1)
        .max(72)
        .refine(
            value => Buffer.byteLength(value, 'utf8') <= 72
        )
}).strict();

module.exports = {
    registerSchema,
    loginSchema
};