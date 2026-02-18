const EXPRESS = require('express')
const ROUTER = EXPRESS.Router()
const CONTROLLER_NAME = require('../controllers/index.controller').reportnarrative
const MIDDLEWARE = require('../middleware/middleware.service')
const VALIDATEWARE = require('../validators/index.validator').reportnarrative
const UPLOADWARE = require('../middleware/uploadware.service')

// Create
ROUTER.post('/', VALIDATEWARE.create, MIDDLEWARE.validateJWT, CONTROLLER_NAME.create)

// Create Bulk
ROUTER.post('/bulk', VALIDATEWARE.createBulk, MIDDLEWARE.validateJWT, CONTROLLER_NAME.createBulk)

// Create Bulk
ROUTER.patch('/bulk', VALIDATEWARE.createBulk, MIDDLEWARE.validateJWT, CONTROLLER_NAME.createBulkOrUpdateExisting)

// Update
ROUTER.patch('/:id', VALIDATEWARE.patch, MIDDLEWARE.validateJWT, CONTROLLER_NAME.updateById)

// Get All
ROUTER.get('/', MIDDLEWARE.validateJWT, CONTROLLER_NAME.getAll)

// Get By ID
ROUTER.get('/:id', MIDDLEWARE.validateJWT, CONTROLLER_NAME.getById)

// Get By ID
ROUTER.get('/assessment/:id', MIDDLEWARE.validateJWT, CONTROLLER_NAME.getAllByAssessmentId)

// Get Data by Assessment ID
// ROUTER.get('/processedNarrative/:id', MIDDLEWARE.validateJWT, CONTROLLER_NAME.getProcessedData)

// Delete Soft
ROUTER.delete('/soft/:id', MIDDLEWARE.validateJWT, CONTROLLER_NAME.deleteSoft)

// Delete Hard
// ROUTER.delete('/hard/:id', MIDDLEWARE.validateJWT, CONTROLLER_NAME.delete)

// Upload Files
//ROUTER.post('/upload/:moduleName/:resourceId',  UPLOADWARE.uploadFile, CONTROLLER_NAME.uploadMedia)

// Get All Files
//ROUTER.get('/media/:moduleName/:resourceId', MIDDLEWARE.validateJWT, CONTROLLER_NAME.getMedia)


module.exports = ROUTER
