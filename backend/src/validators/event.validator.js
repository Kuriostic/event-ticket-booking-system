const { z } = require('zod');

const futureDate = z.string()
    .datetime({ offset: true })
    .refine(
        value => new Date(value).getTime() > Date.now(),
        'Event date must be in the future'
    );

const priceSchema = z.number()
    .min(0)
    .max(1000000)
    .refine(
        value => Math.abs(
            value * 100 - Math.round(value * 100)
        ) < 0.000001,
        'Price must have at most two decimal places'
    );

const createEventSchema = z.object({
    eventCode: z.string()
        .trim()
        .min(2)
        .max(50)
        .regex(/^[a-zA-Z0-9_-]+$/)
        .toUpperCase(),

    name: z.string().trim().min(2).max(150),

    venue: z.string().trim().min(2).max(200),

    category: z.string().trim().min(2).max(100),

    date: futureDate,

    price: priceSchema,

    availableSeats: z.number()
        .int()
        .min(0)
        .max(1000000)
}).strict();

const updateEventSchema = createEventSchema
    .omit({ availableSeats: true })
    .partial()
    .refine(
        value => Object.keys(value).length > 0,
        'At least one field is required'
    );

const addSeatsSchema = z.object({
    seats: z.number()
        .int()
        .min(1)
        .max(1000000)
}).strict();

const queryPrice = z.string()
    .regex(/^\d+(\.\d{1,2})?$/)
    .transform(Number)
    .pipe(z.number().min(0).max(1000000));

const searchEventSchema = z.object({
    name: z.string().trim().min(1).max(150).optional(),

    venue: z.string().trim().min(1).max(200).optional(),

    category: z.string().trim().min(1).max(100).optional(),

    startDate: z.string()
        .datetime({ offset: true })
        .optional(),

    endDate: z.string()
        .datetime({ offset: true })
        .optional(),

    minPrice: queryPrice.optional(),

    maxPrice: queryPrice.optional(),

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

}).strict().superRefine((data, ctx) => {
    if (
        data.minPrice !== undefined &&
        data.maxPrice !== undefined &&
        data.minPrice > data.maxPrice
    ) {
        ctx.addIssue({
            code: 'custom',
            path: ['minPrice'],
            message: 'Minimum price cannot exceed maximum price'
        });
    }

    if (
        data.startDate &&
        data.endDate &&
        new Date(data.startDate) > new Date(data.endDate)
    ) {
        ctx.addIssue({
            code: 'custom',
            path: ['startDate'],
            message: 'Start date cannot exceed end date'
        });
    }
});

module.exports = {
    createEventSchema,
    updateEventSchema,
    addSeatsSchema,
    searchEventSchema
};