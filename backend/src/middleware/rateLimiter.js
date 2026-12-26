const rateLimit = require('express-rate-limit');

const defaultOptions = {
    statusCode: 429,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
};

const loginLimit = rateLimit({
    ...defaultOptions,
    windowMs: 15 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,
    message: {
        success: false,
        message: 'Too many login attempts. Please try again later.',
    },
});

const authLimit = rateLimit({
    ...defaultOptions,
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {
        success: false,
        message: 'Too many authentication requests. Please try again later.',
    },
});

const aiLimit = rateLimit({
    ...defaultOptions,
    windowMs: 15 * 60 * 1000,
    limit: 20,
    message: {
        success: false,
        message: 'AI request limit reached. Please wait a few minutes before trying again.',
    },
});

const apiLimit = rateLimit({
    ...defaultOptions,
    windowMs: 15 * 60 * 1000,
    limit: 200,
    message: {
        success: false,
        message: 'Too many requests. Please slow down and try again later.',
    },
});

module.exports = {
    loginLimit,
    authLimit,
    aiLimit,
    apiLimit,
};
