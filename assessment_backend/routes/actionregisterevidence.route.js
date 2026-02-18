const EXPRESS = require('express')
const ROUTER = EXPRESS.Router()
const CONTROLLER_NAME = require('../controllers/index.controller').actionregisterevidence
const MIDDLEWARE = require('../middleware/middleware.service')
const VALIDATEWARE = require('../validators/index.validator').actionregisterevidence
const UPLOADWARE = require('../middleware/uploadware.service')

// CreateBulk
ROUTER.post('/', MIDDLEWARE.validateJWT, UPLOADWARE.uploadEvidenceFile, CONTROLLER_NAME.createBulk)

// Get with actionRegisterId
ROUTER.get('/:actionRegisterId', MIDDLEWARE.validateJWT, CONTROLLER_NAME.fetchEvidencesWithActionRegisterId);

module.exports = ROUTER