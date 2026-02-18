const EXPRESS = require('express')
const ROUTER = EXPRESS.Router()
const CONTROLLER_NAME = require('../controllers/index.controller').user
const MIDDLEWARE = require('../middleware/middleware.service')
const VALIDATEWARE = require('../validators/index.validator').user

// Create
ROUTER.post('/', VALIDATEWARE.create,  MIDDLEWARE.validateJWT, CONTROLLER_NAME.create)

// Login
ROUTER.post('/auth/email', MIDDLEWARE.validateLogin, CONTROLLER_NAME.login)

// Activate
ROUTER.post('/auth/activate/:token', CONTROLLER_NAME.activate)

// Reset Password Mail
ROUTER.post('/auth/resetPasswordRequest', CONTROLLER_NAME.sendResetPasswordEmail)

// Reset Password
ROUTER.post('/auth/reset/:token', CONTROLLER_NAME.resetPassword)

// Update
ROUTER.patch('/:id', VALIDATEWARE.patch,  MIDDLEWARE.validateJWT, CONTROLLER_NAME.updateById)

// Get All
ROUTER.get('/', MIDDLEWARE.validateJWT, CONTROLLER_NAME.getAll)

// Get By ID
ROUTER.get('/:id', MIDDLEWARE.validateJWT, CONTROLLER_NAME.getById)

// Delete Soft
ROUTER.delete('/soft/:id', MIDDLEWARE.validateJWT, CONTROLLER_NAME.deleteSoft)

// Delete Hard
ROUTER.delete('/hard/:id', MIDDLEWARE.validateJWT, CONTROLLER_NAME.delete)



module.exports = ROUTER
