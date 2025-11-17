const Joi = require('joi')
const app = require('express')()
const validator = require('express-joi-validation').createValidator({})

const registerSchema = Joi.object({
    email: Joi.string().email().min(8).max(255).required().lowercase(),
  name: Joi.string().required(),
  password: Joi.string().required().min(8),
  passwordConfirmation: Joi.valid(Joi.ref('password')),
})
