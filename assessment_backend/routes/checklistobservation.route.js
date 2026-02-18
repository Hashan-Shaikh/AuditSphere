const EXPRESS = require('express')
const ROUTER = EXPRESS.Router()
const CONTROLLER_NAME = require('../controllers/index.controller').checklistobservation
const MIDDLEWARE = require('../middleware/middleware.service')
const VALIDATEWARE = require('../validators/index.validator').checklistobservation
const UPLOADWARE = require('../middleware/uploadware.service')

// Create
// ROUTER.post('/', VALIDATEWARE.create,  MIDDLEWARE.validateJWT, CONTROLLER_NAME.create)

// Create Bulk
// ROUTER.post('/bulk', VALIDATEWARE.createBulk,  MIDDLEWARE.validateJWT, CONTROLLER_NAME.createBulk)

// Create Bulk
ROUTER.post('/', VALIDATEWARE.create,  MIDDLEWARE.validateJWT, UPLOADWARE.uploadChecklistEvidences, CONTROLLER_NAME.create)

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
