const Joi = require('joi');

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  name: Joi.string().min(3).max(255).required(),
  phone: Joi.string().pattern(/^[0-9+\-\s()]+$/).required(),
  nisn: Joi.string().length(10).required(),
  school_name: Joi.string().required(),
  major: Joi.string().required(),
  birth_date: Joi.date().max('now').required(),
  address: Joi.string().required(),
  applied_program: Joi.string().required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

module.exports = { registerSchema, loginSchema };