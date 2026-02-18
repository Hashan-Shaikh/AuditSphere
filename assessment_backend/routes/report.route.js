const EXPRESS = require('express')
const ROUTER = EXPRESS.Router()
const CONTROLLER_NAME = require('../controllers/index.controller').report
const MIDDLEWARE = require('../middleware/middleware.service')
const VALIDATEWARE = require('../validators/index.validator').report
const UPLOADWARE = require('../middleware/uploadware.service')

// Create
ROUTER.post('/', VALIDATEWARE.create, MIDDLEWARE.validateJWT, CONTROLLER_NAME.create)

// Create Bulk
ROUTER.post('/bulk', VALIDATEWARE.createBulk, MIDDLEWARE.validateJWT, CONTROLLER_NAME.createBulk)

// Update
ROUTER.patch('/:id', VALIDATEWARE.patch, MIDDLEWARE.validateJWT, CONTROLLER_NAME.updateById)

// Get All
ROUTER.get('/', MIDDLEWARE.validateJWT, CONTROLLER_NAME.getAll)

// Get By ID
ROUTER.get('/:id', MIDDLEWARE.validateJWT, CONTROLLER_NAME.getById)

// Get Data by Assessment ID
ROUTER.get('/processedReport/:id', MIDDLEWARE.validateJWT, CONTROLLER_NAME.getProcessedData)

// Generates PDF Report Template
ROUTER.post('/generate/:assessmentId', MIDDLEWARE.validateJWT, UPLOADWARE.uploadScreenshots, CONTROLLER_NAME.generateAssessmentReport)

// Generates PDF Report Template
ROUTER.get('/generate/checklist/:checklistId', MIDDLEWARE.validateJWT, CONTROLLER_NAME.generateChecklistReport)

// Delete Soft
ROUTER.delete('/soft/:id', MIDDLEWARE.validateJWT, CONTROLLER_NAME.deleteSoft)

// Delete Hard
ROUTER.delete('/hard/:id', MIDDLEWARE.validateJWT, CONTROLLER_NAME.delete)

// Upload Files
ROUTER.post('/upload', UPLOADWARE.uploadReportFile, CONTROLLER_NAME.attachToReport)

// Get All Files
//ROUTER.get('/media/:moduleName/:resourceId', MIDDLEWARE.validateJWT, CONTROLLER_NAME.getMedia)

// download report
ROUTER.get('/download/:id', MIDDLEWARE.validateJWT, CONTROLLER_NAME.downloadReportById)


module.exports = ROUTER
