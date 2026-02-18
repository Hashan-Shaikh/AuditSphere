const EXPRESS = require('express')
const ROUTER = EXPRESS.Router()
const CONTROLLER_NAME = require('../controllers/index.controller').clientmediafile
const MIDDLEWARE = require('../middleware/middleware.service')
const VALIDATEWARE = require('../validators/index.validator').clientmediafile
const UPLOADWARE = require('../middleware/uploadware.service')

// CreateBulk
ROUTER.post('/upload/:id', MIDDLEWARE.validateJWT, UPLOADWARE.uploadClientMediaFile, CONTROLLER_NAME.create)

module.exports = ROUTER