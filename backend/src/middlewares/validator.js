const Joi = require('joi');
const ApiResponse = require('../utils/responses');

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));
      return ApiResponse.error(res, 'Validation failed', 422, details);
    }

    req.body = value;
    next();
  };
};

module.exports = { validate };