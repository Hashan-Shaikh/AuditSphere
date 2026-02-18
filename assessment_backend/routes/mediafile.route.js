const EXPRESS = require('express')
const ROUTER = EXPRESS.Router()
const CONTROLLER_NAME = require('../controllers/index.controller').mediafile
const MIDDLEWARE = require('../middleware/middleware.service')
const VALIDATEWARE = require('../validators/index.validator').mediafile
const UPLOADWARE = require('../middleware/uploadware.service')

// Create
ROUTER.post('/attachement/:assessmentId', VALIDATEWARE.upload, MIDDLEWARE.validateJWT, UPLOADWARE.uploadMediaFile, CONTROLLER_NAME.attachToAssessment)

//GET List of Images
ROUTER.get('/attached/:assessmentId', MIDDLEWARE.validateJWT, CONTROLLER_NAME.getAttachedMedia)

//GET Image
ROUTER.get('/download', MIDDLEWARE.validateJWT, CONTROLLER_NAME.downloadFile)

//delete the attachments
ROUTER.delete('/soft/:id', CONTROLLER_NAME.deleteAttachement)

module.exports = ROUTER
