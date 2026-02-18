const VALIDATOR = require('node-input-validator')
const MODELS = require('../models/index')
const MESSAGES = require("../helpers/messages.service");

// This service contains validators for data

module.exports = {
  // validator for create request
  upload: function (_req, _res, _next) {
    const VALIDATE = new VALIDATOR.Validator(_req.body, {
      // assessmentId: 'required',
      // questionId: 'required',
      // fieldtypeId: 'required',
    })

    VALIDATE.check().then(async (_matched) => {
      if (_matched === false) {
        _res.status(MESSAGES.BAD_REQUEST.code).send(VALIDATE.errors)
      } else {
        _next()
      }
    })
  },
}
