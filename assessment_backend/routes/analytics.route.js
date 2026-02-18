const EXPRESS = require('express')
const ROUTER = EXPRESS.Router()
const CONTROLLER_NAME = require('../controllers/index.controller').analytics
const MIDDLEWARE = require('../middleware/middleware.service')
const VALIDATEWARE = require('../validators/index.validator').analytics
const UPLOADWARE = require('../middleware/uploadware.service')

// Get ORR Analytics
ROUTER.get('/orr/:assessmentId', VALIDATEWARE.getProjectOverview,  MIDDLEWARE.validateJWT, CONTROLLER_NAME.getOrrAnalyticsOverview)

// Get Maturity Analytics
ROUTER.get('/qhsse/:assessmentId', VALIDATEWARE.getProjectOverview,  MIDDLEWARE.validateJWT, CONTROLLER_NAME.getQhsseAnalyticsOverview)

// Get Due Diligence Analytics
ROUTER.get('/dueDiligence/:assessmentId', VALIDATEWARE.getProjectOverview,  MIDDLEWARE.validateJWT, CONTROLLER_NAME.getDueDiligenceAnalyticsOverview)

// Get ORR Analytics
ROUTER.get('/projectManagement/:assessmentId', VALIDATEWARE.getProjectOverview,  MIDDLEWARE.validateJWT, CONTROLLER_NAME.getProjectManagementAnalyticsOverview)

// Get ORR Analytics
ROUTER.get('/operationalExecution/:assessmentId', VALIDATEWARE.getProjectOverview,  MIDDLEWARE.validateJWT, CONTROLLER_NAME.getOperationExecutionAnalyticsOverview)

// Create
ROUTER.post('/clientdashboard', VALIDATEWARE.clientDashboard,  MIDDLEWARE.validateJWT, CONTROLLER_NAME.getClientDashboardAnlytics)


module.exports = ROUTER
