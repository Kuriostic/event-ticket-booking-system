const { z } = require('zod');

const bookTicketsSchema = z.object({
    tickets: z.number()
        .int()
        .min(1)
        .max(1000000)
}).strict();

const cancelBookingSchema = z.object({})
    .strict();

const bookingQuerySchema = z.object({
    page: z.string()
        .regex(/^[1-9]\d*$/)
        .transform(Number)
        .pipe(z.number().int().max(10000))
        .optional(),

    limit: z.string()
        .regex(/^[1-9]\d*$/)
        .transform(Number)
        .pipe(z.number().int().max(100))
        .optional()
}).strict();

module.exports = {
    bookTicketsSchema,
    cancelBookingSchema,
    bookingQuerySchema
};