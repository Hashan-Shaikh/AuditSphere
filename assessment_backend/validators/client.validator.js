const VALIDATOR = require('node-input-validator')
const MODELS = require('../models/index')
const MESSAGES = require("../helpers/messages.service");

// This service contains validators for data

module.exports = {
  // validator for create request
  create: function (_req, _res, _next) {
    const VALIDATE = new VALIDATOR.Validator(_req.body, {
      name: 'required',
      isActive: 'required',
      addressLine1: 'required',
      addressLine2: 'required',
      city: 'required',
      zip: 'required',
      country: 'required',
      phone: 'required',
      email: 'required'
    })
    VALIDATE.check().then(async (_matched) => {
        if (_matched === false) {
            _res.status(MESSAGES.BAD_REQUEST.code).send(VALIDATE.errors)
        } else {
            _next()
        }
    })
  },

  // validator for create bulk request
  createBulk: function (_req, _res, _next) {
    const VALIDATE = new VALIDATOR.Validator(_req.body, {
                  'data': 'required|array',
      'data.*.name': 'required',
      'data.*.isActive': 'required',
      'data.*.addressLine1': 'required',
      'data.*.addressLine2': 'required',
      'data.*.city': 'required',
      'data.*.zip': 'required',
      'data.*.country': 'required',
      'data.*.phone': 'required',
      'data.*.email': 'required'
    })
    VALIDATE.check().then(async (_matched) => {
        if (_matched === false) {
            _res.status(MESSAGES.BAD_REQUEST.code).send(VALIDATE.errors)
        } else {
            _next()
        }
    })
  },

  // validator for patch request
  patch: function (_req, _res, _next) {
    const VALIDATE = new VALIDATOR.Validator(_req.body, {
    })
    VALIDATE.check().then(async (_matched) => {
        if (_matched === false) {
            _res.status(MESSAGES.BAD_REQUEST.code).send(VALIDATE.errors)
        } else {
            _next()
        }
    })
  }
}
