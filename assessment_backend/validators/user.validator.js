const VALIDATOR = require('node-input-validator')
const MODELS = require('../models/index')
const MESSAGES = require("../helpers/messages.service");

// This service contains validators for data

module.exports = {
  // validator for create request
  create: function (_req, _res, _next) {
    const VALIDATE = new VALIDATOR.Validator(_req.body, {
      // firstName: 'required',
      // lastName: 'required',
      // email: 'required',
      // contact: 'required',
      // password: 'required'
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
      'data.*.firstName': 'required',
      'data.*.lastName': 'required',
      'data.*.email': 'required',
      'data.*.contact': 'required',
      'data.*.password': 'required'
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
