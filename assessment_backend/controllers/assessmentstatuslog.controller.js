const MESSAGES = require('../helpers/messages.service')
const LOGGER = require('../helpers/logger.service')
const CRYPTO = require('../helpers/crypto.service')
const DB_LAYER = require('../orm/index.orm')
const PAGE = require('../helpers/pagination.service')
const DIRECTORY_SERVICE = require('../helpers/directory.service')
var path = require('path')

module.exports = {
    // create request
    async create(_req, _res) {
        try {


            const OBJ = await DB_LAYER.assessmentstatuslog.create(_req.body)
            // Send success response
            _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send({ id: OBJ.id })
        } catch (_error) {
            LOGGER.logError(_error)
            MESSAGES.INTERNAL_SERVER_ERROR.details = _error
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
        }
    },

    async getAllByAssessmentId(_req, _res) {
        try {
            // check if get all or get page
            const { page, size } = _req.query;
            const id = _req.params.id;

            let condition = { assessmentId: id }   // add conditions here or send condition json from UI (leave blank to get all)

            let OBJ;    // store data in this variable

            if (page && size) {
                const { limit, offset } = PAGE.getPagination(page, size);
                OBJ = await DB_LAYER.assessmentstatuslog.getAll([], limit, offset, condition)
            } else {
                OBJ = await DB_LAYER.assessmentstatuslog.getAll([], 0, 0, condition)
            }

            // Send success response
            _res.status(MESSAGES.SUCCESSFUL.code).send(OBJ)
        } catch (_error) {
            LOGGER.logError(_error)
            MESSAGES.INTERNAL_SERVER_ERROR.details = _error
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
        }
    },

}