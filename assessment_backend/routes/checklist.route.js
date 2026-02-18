const EXPRESS = require('express')
const ROUTER = EXPRESS.Router()
const CONTROLLER_NAME = require('../controllers/index.controller').checklist
const MIDDLEWARE = require('../middleware/middleware.service')
const VALIDATEWARE = require('../validators/index.validator').checklist
const UPLOADWARE = require('../middleware/uploadware.service')

// Create
ROUTER.post('/', VALIDATEWARE.create, MIDDLEWARE.validateJWT, CONTROLLER_NAME.create)

// Create Bulk
ROUTER.post('/bulk', VALIDATEWARE.createBulk, MIDDLEWARE.validateJWT, CONTROLLER_NAME.createBulk)

// Create Bulk
ROUTER.post('/submit/:id', VALIDATEWARE.submit, MIDDLEWARE.validateJWT, CONTROLLER_NAME.submitChecklist)

// Update
ROUTER.patch('/:id', VALIDATEWARE.patch, MIDDLEWARE.validateJWT, CONTROLLER_NAME.updateById)

// Get All
ROUTER.get('/', MIDDLEWARE.validateJWT, CONTROLLER_NAME.getAll)

// Get By ID
ROUTER.get('/:id', MIDDLEWARE.validateJWT, CONTROLLER_NAME.getById)

// Delete Soft
ROUTER.delete('/soft/:id', MIDDLEWARE.validateJWT, CONTROLLER_NAME.deleteSoft)

// Delete Hard
ROUTER.delete('/hard/:id', MIDDLEWARE.validateJWT, CONTROLLER_NAME.delete)

//add recommendation and action log
ROUTER.post('/createRecommendationAndAction', MIDDLEWARE.validateJWT, UPLOADWARE.uploadEvidenceFile, CONTROLLER_NAME.createRecommendationAndAction)

//get all by checklist id
ROUTER.get('/allByChecklistId/:id', CONTROLLER_NAME.getAllByChecklistId)

// Upload Files
//ROUTER.post('/upload/:moduleName/:resourceId',  UPLOADWARE.uploadFile, CONTROLLER_NAME.uploadMedia)

// Get All Files
//ROUTER.get('/media/:moduleName/:resourceId', MIDDLEWARE.validateJWT, CONTROLLER_NAME.getMedia)


module.exports = ROUTER
