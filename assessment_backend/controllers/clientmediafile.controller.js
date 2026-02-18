const MESSAGES = require('../helpers/messages.service')
const LOGGER = require('../helpers/logger.service')
const CRYPTO = require('../helpers/crypto.service')
const DB_LAYER = require('../orm/index.orm')
const PAGE = require('../helpers/pagination.service')
const DIRECTORY_SERVICE = require('../helpers/directory.service')
var path = require('path')

module.exports = {
    async create(_req, _res) {
        try {

            //create the record
            const clientMediaFile = {
                clientId: _req.params.id,
                systemFileName: _req.file.filename,
                originalFileName: _req.file.originalname,
                isDeleted: false,
            }

            //make a db call
            const obj = await DB_LAYER.clientmediafile.create(clientMediaFile)
            if (obj) {
                return _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(obj)
            }

        } catch (_error) {
            LOGGER.logError(_error)
            MESSAGES.INTERNAL_SERVER_ERROR.details = _error
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
        }
    },
}