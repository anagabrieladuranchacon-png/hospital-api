'use strict';

const rateLimit = require('express-rate-limit');
const env = require('../config/env');
const AppError = require('../utils/AppError');

const sharedOptions = {
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.isTest,
  handler: (_req, _res, next) =>
    next(
      new AppError(
        429,
        'RATE_LIMIT_EXCEEDED',
        'Demasiadas peticiones, intente nuevamente más tarde',
      ),
    ),
};

const apiLimiter = rateLimit({
  ...sharedOptions,
  windowMs: 15 * 60 * 1000,
  max: 100,
});

const authLimiter = rateLimit({
  ...sharedOptions,
  windowMs: 15 * 60 * 1000,
  max: 5,
});

module.exports = { apiLimiter, authLimiter };
