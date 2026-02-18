const MESSAGES = require('../helpers/messages.service')
const LOGGER = require('../helpers/logger.service')
const CRYPTO = require('../helpers/crypto.service')
const TOKEN = require('../helpers/token.service')
const DB_LAYER = require('../orm/index.orm')
const PAGE = require('../helpers/pagination.service')
const DIRECTORY_SERVICE = require('../helpers/directory.service')
var path = require('path')
const fs = require('fs')
const db = require('../models/index')

module.exports = {
  // create request
  async create(_req, _res) {
    try {

      //converting formData strings to integer..
      _req.body.projectId = parseInt(_req.body.projectId);
      _req.body.assessmentIdId = parseInt(_req.body.assessmentId);
      _req.body.clientId = parseInt(_req.body.clientId);
      _req.body.questionId = null;
      _req.body.actDate = _req.body.actDate ? _req.body.actDate : null;
      _req.body.doDate = _req.body.doDate ? _req.body.doDate : null;
      _req.body.comment = _req.body.comment ? _req.body.comment : null;
      _req.body.assessmentId = parseInt(_req.body.assessmentId);
      _req.body.checklistId = parseInt(_req.body.checklistId);

      const transaction = db.sequelize.transaction(async (t) => {

        const actionRegister = await DB_LAYER.actionregister.create(_req.body, { transaction: t })

        let evidences = []
        let evidence = {}

        _req.files.forEach((file) => {

          evidence = {
            actionRegisterId: actionRegister.id,
            systemFileName: file.filename,
            originalFileName: file.originalname,
            isDeleted: false,
          }
          evidences.push(evidence)
        })

        if (_req.files.length > 0) {
          await DB_LAYER.actionregisterevidence.createBulk(evidences, { transaction: t })
        }

      });

      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send({})
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  // create bulk request
  async createBulk(_req, _res) {
    try {


      const OBJ = await DB_LAYER.actionregister.createBulk(_req.body.data)
      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(OBJ)
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  // update by id request
  async updateById(_req, _res) {
    try {

      //converting formData strings to integer..
      _req.body.projectId = parseInt(_req.body.projectId);
      _req.body.assessmentIdId = parseInt(_req.body.assessmentId);
      _req.body.clientId = parseInt(_req.body.clientId);

      //check for statuses and update adminreview field
      const decodedToken = TOKEN.getRequestingUserData(_req.rawHeaders[11]);
      const roleId = decodedToken.roleId;

      //case for client to make a action close request for admin
      if (_req.body.prevStatus === 'open' && _req.body.status === 'closed' && roleId == process.env.CLIENT_ID) {
        _req.body.isAdminReview = 1;
      }

      //case for the admin to accept or reject the request of action closed

      //case for acceptance
      if (_req.body.adminApproval == 'accept' && roleId == process.env.ADMIN_ID) {
        _req.body.prevStatus = null
        _req.body.isAdminReview = 0
      }

      //case for rejection
      if (_req.body.adminApproval == 'reject' && roleId == process.env.ADMIN_ID) {
        const actionRegister = await DB_LAYER.actionregister.getOne({ id: _req.params.id })
        _req.body.status = actionRegister.prevStatus
        _req.body.prevStatus = null
        _req.body.isAdminReview = 0
      }

      db.sequelize.transaction(async (t) => {

        //update action register
        await DB_LAYER.actionregister.update({
          id: _req.params.id
        }, _req.body, { transaction: t })

        //create evidences by iterating files (bulk create)
        let evidences = []
        let evidence = {}

        _req.files.forEach((file) => {

          evidence = {
            actionRegisterId: _req.params.id,
            systemFileName: file.filename,
            originalFileName: file.originalname,
            isDeleted: false,
          }
          evidences.push(evidence)
        })

        if (_req.files.length > 0) {
          await DB_LAYER.actionregisterevidence.createBulk(evidences, { transaction: t })
        }


        //delete from server and soft delete from db
        const fileIds = _req.body.deleteFiles.split(',')
        const actionRegisterEvidences = await DB_LAYER.actionregisterevidence.getAll([], 0, 0, { id: fileIds })
        let filePath = '';
        actionRegisterEvidences.forEach((evidence) => {
          filePath = path.join('public', 'evidencefile', `${evidence.dataValues.systemFileName}`)
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath, { transaction: t })
          }
        })
        await DB_LAYER.actionregisterevidence.softDeleteByCondition({ id: fileIds }, { transaction: t })

      });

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

      const OBJ = await DB_LAYER.actionregister.getOne(condition)


      // Send success response
      _res.status(MESSAGES.SUCCESSFUL.code).send(OBJ)
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  // get all request
  async getAll(_req, _res) {
    try {
      // check if get all or get page
      const { page, size } = _req.query;

      let condition = {}   // add conditions here or send condition json from UI (leave blank to get all)

      let OBJ;    // store data in this variable

      if (page && size) {
        const { limit, offset } = PAGE.getPagination(page, size);
        OBJ = await DB_LAYER.actionregister.getAll([], limit, offset, condition)
      } else {
        OBJ = await DB_LAYER.actionregister.getAll([], 0, 0, condition)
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
      await DB_LAYER.actionregister.softDeleteByCondition({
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
      await DB_LAYER.actionregister.deleteByCondition({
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
  async getMedia(_req, _res) {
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
