const EXPRESS = require('express')
const PATH = require('path')
const COOKIE_PARSER = require('cookie-parser')
const CORS = require('cors')
const PASSPORT = require('passport')
const LOGGER = require('morgan')

// env file
require('dotenv').config()

// passport config file
require('./config/passport')

// Router
const INDEX_ROUTER = require('./routes/index')

const APP = EXPRESS()

// Cors setup
APP.use(CORS())
APP.options('*', CORS())


APP.use(LOGGER('dev'))
APP.use(EXPRESS.json({limit: '50mb'}))
APP.use(EXPRESS.urlencoded({ limit: '50mb', extended: false }))
APP.use(COOKIE_PARSER())
APP.use(PASSPORT.initialize())

// eslint-disable-next-line no-undef
APP.use(EXPRESS.static(PATH.join(__dirname, '/public')))
APP.use(EXPRESS.static('public'))

// API Index route
APP.use('/api', INDEX_ROUTER)

module.exports = APP
