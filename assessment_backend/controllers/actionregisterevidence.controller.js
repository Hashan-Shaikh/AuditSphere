const MESSAGES = require('../helpers/messages.service')
const LOGGER = require('../helpers/logger.service')
const CRYPTO = require('../helpers/crypto.service')
const DB_LAYER = require('../orm/index.orm')
const PAGE = require('../helpers/pagination.service')
const DIRECTORY_SERVICE = require('../helpers/directory.service')
var path = require('path')

module.exports = {
    // create request
    async createBulk(_req, _res) {
        try {

            let evidences = []
            let evidence = {}
            var actionRegisterEvidences;

            _req.files.forEach((file) => {

                evidence = {
                    actionRegisterId: _req.body.actionRegisterId,
                    systemFileName: _req.files.filename,
                    originalFileName: _req.files.originalname,
                    isDeleted: false,
                }
                evidences.push(evidence)
            })

            if (_req.files.length > 0) {
                actionRegisterEvidences = await DB_LAYER.actionregisterevidence.createBulk(evidences)
            }

            // Send success response
            _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send({ evidences: actionRegisterEvidences })
        } catch (_error) {
            LOGGER.logError(_error)
            MESSAGES.INTERNAL_SERVER_ERROR.details = _error
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
        }
    },

    async fetchEvidencesWithActionRegisterId(_req, _res) {
        try {

            let condition = {
                actionRegisterId: _req.params.actionRegisterId,
            }

            const actionRegisterEvidences = await DB_LAYER.actionregisterevidence.getAll([], 0, 0, condition)
            _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(actionRegisterEvidences);

        }
        catch (_error) {
            LOGGER.logError(_error)
            MESSAGES.INTERNAL_SERVER_ERROR.details = _error
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
        }
    },

}