const EXPRESS = require('express')
const ROUTER = EXPRESS.Router()
const CONTROLLER_NAME = require('../controllers/index.controller').dashboard
const MIDDLEWARE = require('../middleware/middleware.service')
//const VALIDATEWARE = require('../validators/index.validator').client
const UPLOADWARE = require('../middleware/uploadware.service')

// Get All Stats
ROUTER.get('/tiles', MIDDLEWARE.validateJWT, CONTROLLER_NAME.getDashboardStats)

// Get client Stats
ROUTER.get('/clientstats', MIDDLEWARE.validateJWT, CONTROLLER_NAME.getClientsStats)

module.exports = ROUTER