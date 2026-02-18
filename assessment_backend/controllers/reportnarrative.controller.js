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


            const OBJ = await DB_LAYER.reportnarrative.create(_req.body)
            // Send success response
            _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send({ id: OBJ.id })
        } catch (_error) {
            LOGGER.logError(_error)
            MESSAGES.INTERNAL_SERVER_ERROR.details = _error
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
        }
    },

    // create bulk request
    async createBulk(_req, _res) {
        try {


            const OBJ = await DB_LAYER.reportnarrative.createBulk(_req.body.data)
            // Send success response
            _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(OBJ)
        } catch (_error) {
            LOGGER.logError(_error)
            MESSAGES.INTERNAL_SERVER_ERROR.details = _error
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
        }
    },

    /**
   * Bulk Creates Records and Bulk Updates the existing ones
   * @param {*} _req 
   * @param {*} _res 
   */
    async createBulkOrUpdateExisting(_req, _res) {
        try {

            const OBJ = await DB_LAYER.reportnarrative.bulkCreateOrUpdateExisting(_req.body)

            // Send success response
            _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(OBJ)
        }
        catch (_error) {
            LOGGER.logError(_error)
            MESSAGES.INTERNAL_SERVER_ERROR.details = _error
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
        }
    },

    // update by id request
    async updateById(_req, _res) {
        try {


            await DB_LAYER.reportnarrative.update({
                id: _req.params.id
            }, _req.body)
            // Send success response
            _res.status(MESSAGES.SUCCESSFUL_UPDATE.code).send(MESSAGES.SUCCESSFUL_UPDATE)
        } catch (_error) {
            LOGGER.logError(_error)
            MESSAGES.INTERNAL_SERVER_ERROR.details = _error
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
        }
    },

    // get by id request
    async getById(_req, _res) {
        try {
            // condition
            let condition = {
                id: _req.params.id
            }

            const OBJ = await DB_LAYER.reportnarrative.getOne(condition)


            // Send success response
            _res.status(MESSAGES.SUCCESSFUL.code).send(OBJ)
        } catch (_error) {
            LOGGER.logError(_error)
            MESSAGES.INTERNAL_SERVER_ERROR.details = _error
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
        }
    },

    // get by id request
    async getAllByAssessmentId(_req, _res) {
        try {
            // condition
            let condition = {
                assessmentId: _req.params.id
            }

            const OBJ = await DB_LAYER.reportnarrative.getAll(['isDeleted', 'updatedAt', 'createdAt'], 0, 0, condition)

            // Send success response
            _res.status(MESSAGES.SUCCESSFUL.code).send(OBJ)
        } catch (_error) {
            LOGGER.logError(_error)
            MESSAGES.INTERNAL_SERVER_ERROR.details = _error
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
        }
    },

    // get by id request
    // async getProcessedData(_req, _res) {
    //     try {
    //         // condition
    //         let condition = {
    //             assessmentId: _req.params.id
    //         }

    //         const AllObjects = await DB_LAYER.reportnarrative.getAll(['isDeleted', 'updatedAt', 'createdAt'], 0, 0, condition)
    //         let OBJ = {};

    //         AllObjects.forEach(narrative => {
    //             if (!OBJ.hasOwnProperty(narrative.columnIdName)) {
    //                 OBJ[narrative.columnIdName] = narrative.text
    //             }
    //         })

    //         condition = {
    //             assessmentId: _req.params.id,
    //             isDeleted: 0,
    //         }

    //         const actionRegisters = await DB_LAYER.actionregister.getAll([], 0, 0, condition)
    //         const actionLogs = []
    //         actionRegisters.forEach(actionregister => {
    //             var obj = {
    //                 source: actionregister.source,
    //                 action: actionregister.action,
    //                 priority: actionregister.priority,
    //             }
    //             actionLogs.push(obj)
    //         })
    //         OBJ.actionLogs = actionLogs
    //         // Send success response
    //         _res.status(MESSAGES.SUCCESSFUL.code).send(OBJ)
    //     } catch (_error) {
    //         LOGGER.logError(_error)
    //         MESSAGES.INTERNAL_SERVER_ERROR.details = _error
    //         _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    //     }
    // },

    // get all request
    async getAll(_req, _res) {
        try {
            // check if get all or get page
            const { page, size } = _req.query;

            let condition = {}   // add conditions here or send condition json from UI (leave blank to get all)

            let OBJ;    // store data in this variable

            if (page && size) {
                const { limit, offset } = PAGE.getPagination(page, size);
                OBJ = await DB_LAYER.reportnarrative.getAll([], limit, offset, condition)
            } else {
                OBJ = await DB_LAYER.reportnarrative.getAll([], 0, 0, condition)
            }



            // Send success response
            _res.status(MESSAGES.SUCCESSFUL.code).send(OBJ)
        } catch (_error) {
            LOGGER.logError(_error)
            MESSAGES.INTERNAL_SERVER_ERROR.details = _error
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
        }
    },

    // soft delete by id request
    async deleteSoft(_req, _res) {
        try {
            await DB_LAYER.reportnarrative.softDeleteByCondition({
                id: _req.params.id
            })
            // Send success response
            _res.status(MESSAGES.SUCCESSFUL_DELETE.code).send(MESSAGES.SUCCESSFUL_DELETE)
        } catch (_error) {
            LOGGER.logError(_error)
            MESSAGES.INTERNAL_SERVER_ERROR.details = _error
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
        }
    },

    // hard delete by id request
    async delete(_req, _res) {
        try {
            await DB_LAYER.reportnarrative.deleteByCondition({
                id: _req.params.id
            })
            // Send success response
            _res.status(MESSAGES.SUCCESSFUL_DELETE.code).send(MESSAGES.SUCCESSFUL_DELETE)
        } catch (_error) {
            LOGGER.logError(_error)
            MESSAGES.INTERNAL_SERVER_ERROR.details = _error
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
        }
    },

    //   async uploadMedia(_req, _res) {
    //         try {
    //             _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send({
    //                 localPath: _req.body.fileLocalPath
    //             })
    //         } catch (_error) {
    //             LOGGER.logError(_error)
    //             _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
    //         }
    //     },

    //     // get all documents by task id
    //     async getMedia (_req, _res) {
    //         try {
    //             // Get base path
    //             const baseDirPath = path.join(__dirname, '..', 'public', _req.params.moduleName);

    //             const files = {
    //                 basePath: 'records/' + _req.params.resourceId + '/',
    //                 files: DIRECTORY_SERVICE.getAllFilesInDirectory(path.join(baseDirPath, '/', _req.params.resourceId))
    //             }

    //             // Send success response
    //             _res.status(MESSAGES.SUCCESSFUL.code).send(files)
    //         } catch (_error) {
    //             LOGGER.logError(_error)
    //             _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
    //         }
    //     },
}
