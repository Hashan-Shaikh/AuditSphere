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

      const OBJ = await DB_LAYER.question.create(_req.body)

      /** creates question assessments linkage */
      const params = { ..._req.body, questionId: OBJ.id }
      const questionAssessment = await DB_LAYER.assessmentquestion.create(params);

      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send({ question: OBJ, questionAssessment })
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

 // create bulk request
 async createBulk (_req, _res) {
    try {
      
      
      const OBJ = await DB_LAYER.question.createBulk(_req.body.data)
      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(OBJ)
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)    }
  },

 // update by id request
 async updateById (_req, _res) {
   try {
      
      
      await DB_LAYER.question.update({
        id: _req.params.id
      }, _req.body)
      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_UPDATE.code).send(MESSAGES.SUCCESSFUL_UPDATE)
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)    }
  },

  // get by id request
  async getById (_req, _res) {
    try {
      // condition
      let condition = {
        id: _req.params.id
      }

      const OBJ = await DB_LAYER.question.getOne(condition)
      
      
      // Send success response
      _res.status(MESSAGES.SUCCESSFUL.code).send(OBJ)
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)    }
  },

  // get all request
  async getAll (_req, _res) {
    try {
        // check if get all or get page
        const { page, size } = _req.query;

        let condition = {}   // add conditions here or send condition json from UI (leave blank to get all)

        let OBJ;    // store data in this variable

        if(page && size){
            const {limit, offset} = PAGE.getPagination(page, size);
            OBJ = await DB_LAYER.question.getAll([], limit, offset, condition)
        } else {
            OBJ = await DB_LAYER.question.getAll([], 0, 0, condition)
        }

       
       
      // Send success response
      _res.status(MESSAGES.SUCCESSFUL.code).send(OBJ)
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)    }
  },

  // soft delete by id request
  async deleteSoft (_req, _res) {
    try {
      await DB_LAYER.question.softDeleteByCondition({
        id: _req.params.id
      })
      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_DELETE.code).send(MESSAGES.SUCCESSFUL_DELETE)
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)    }
  },

  // hard delete by id request
  async delete (_req, _res) {
    try {
      await DB_LAYER.question.deleteByCondition({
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

  async uploadMedia(_req, _res) {
        try {
            _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send({
                localPath: _req.body.fileLocalPath
            })
        } catch (_error) {
            LOGGER.logError(_error)
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
        }
    },

    // get all documents by task id
    async getMedia (_req, _res) {
        try {
            // Get base path
            const baseDirPath = path.join(__dirname, '..', 'public', _req.params.moduleName);

            const files = {
                basePath: 'records/' + _req.params.resourceId + '/',
                files: DIRECTORY_SERVICE.getAllFilesInDirectory(path.join(baseDirPath, '/', _req.params.resourceId))
            }

            // Send success response
            _res.status(MESSAGES.SUCCESSFUL.code).send(files)
        } catch (_error) {
            LOGGER.logError(_error)
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
        }
    },
}
