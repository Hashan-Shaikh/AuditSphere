const EXPRESS = require('express')
const ROUTER = EXPRESS.Router()
const CONTROLLER_NAME = require('../controllers/index.controller').mailserver
const MIDDLEWARE = require('../middleware/middleware.service')
const VALIDATEWARE = require('../validators/index.validator').mailserver
const UPLOADWARE = require('../middleware/uploadware.service')

// Create
ROUTER.post('/', VALIDATEWARE.create,  CONTROLLER_NAME.create)

// Create Bulk
ROUTER.post('/bulk', VALIDATEWARE.createBulk,  CONTROLLER_NAME.createBulk)

// Update
ROUTER.patch('/:id', VALIDATEWARE.patch,  CONTROLLER_NAME.updateById)

// Get All
ROUTER.get('/', CONTROLLER_NAME.getAll)

// Get By ID
ROUTER.get('/:id', CONTROLLER_NAME.getById)

// Delete Soft
ROUTER.delete('/soft/:id', CONTROLLER_NAME.deleteSoft)

// Delete Hard
ROUTER.delete('/hard/:id', CONTROLLER_NAME.delete)

// Upload Files
//ROUTER.post('/upload/:moduleName/:resourceId',  UPLOADWARE.uploadFile, CONTROLLER_NAME.uploadMedia)

// Get All Files
//ROUTER.get('/media/:moduleName/:resourceId', CONTROLLER_NAME.getMedia)


module.exports = ROUTER
