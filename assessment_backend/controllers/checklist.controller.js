const MESSAGES = require('../helpers/messages.service')
const LOGGER = require('../helpers/logger.service')
const CRYPTO = require('../helpers/crypto.service')
const DB_LAYER = require('../orm/index.orm')
const PAGE = require('../helpers/pagination.service')
const DIRECTORY_SERVICE = require('../helpers/directory.service')
const path = require('path')
// const { sequelze } = require('../models/index')

/** Helper Method to Calculate Percentage */
const calculatePercentage = (actual, total) => {
  const parsedActual = parseFloat(actual);
  const parsedTotal = parseFloat(total)

  if (isNaN(parsedActual) || isNaN(parsedTotal)) {
    return 0; // Return NaN if the number is not valid
  }

  let percentage = 0;
  try {
    percentage = (parsedActual * 100) / parsedTotal;
    if (isNaN(percentage)) return 0;
  } catch (e) {
    return 0
  }
  return parseFloat(percentage.toFixed(1))
};


module.exports = {

  // create request
  async create(_req, _res) {
    try {
      let checklist = {}

      // Creates Master Template Record
      if (_req.body.isMasterTemplate) {

        checklist = await DB_LAYER.checklist.create({ ..._req.body, type: 'pump' })
      }
      // Creates Checklist template copy record 
      else {

        // gets the master template to create the copy from
        const masterChecklist = await DB_LAYER.checklist.getOne({ id: _req.body.masterTemplateId })

        // prepares checklist field object
        const checklistBody = {
          ...masterChecklist.get(),
          ..._req.body,
          isMasterTemplate: false,
          id: null,
          createdAt: new Date(),
          updatedAt: new Date()
        }

        delete checklistBody.ProjectId; // delets unnecessary fields

        // create the checklist record
        checklist = await DB_LAYER.checklist.create(checklistBody)

        // Creates copies of all Associated Records of the checklist
        if (masterChecklist) {

          // Prepares copies for all associated questions
          const questionsData = [];

          masterChecklist.checklistQuestions.forEach(question => {
            questionsData.push({
              checklistId: checklist.id,
              title: question.title || '-',
              isDeleted: false
            })
          })
          await DB_LAYER.checklistquestion.createBulk(questionsData);
        }

      }

      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send({ id: checklist.id })
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  // create bulk request
  async createBulk(_req, _res) {
    try {


      const OBJ = await DB_LAYER.checklist.createBulk(_req.body.data)
      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(OBJ)
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  async submitChecklist(_req, _res) {

    try {

      // Parses the Request Object
      let { checklist, questions, recommendations } = _req.body

      // console.log(clientId, projectId);

      // Updates the Checklist
      await DB_LAYER.checklist.updateById(_req.params.id, checklist);

      // Fields to be updated for Questions Records
      const questionFieldsToBeUpdated = [
        'title', 'status', 'oneMonthPmFrequency', 'threeMonthPmFrequency', 'sixMonthPmFrequency', 'twelveMonthPmFrequency'
      ]

      // Bulk Updates all the Questions
      await DB_LAYER.checklistquestion.bulkUpdateByIds(questions, questionFieldsToBeUpdated);

      // Bulk Updates all the Questions
      await DB_LAYER.checklistrecommendation.bulkCreateOrUpdateExisting(recommendations);

      // Sends success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send({ id: _req.params.id })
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


      await DB_LAYER.checklist.update({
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

      const OBJ = await DB_LAYER.checklist.getOne(condition)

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
      const { page, size, masterTemplates = true } = _req.query;

      let condition = {}   // add conditions here or send condition json from UI (leave blank to get all)

      if (masterTemplates == 'true') condition.isMasterTemplate = true // check to add any master checklist template

      let OBJ;    // store data in this variable

      if (page && size) {
        const { limit, offset } = PAGE.getPagination(page, size);
        OBJ = await DB_LAYER.checklist.getAll([], limit, offset, condition, false)
      } else {
        OBJ = await DB_LAYER.checklist.getAll([], 0, 0, condition, false)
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
      await DB_LAYER.checklist.softDeleteByCondition({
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
      await DB_LAYER.checklist.deleteByCondition({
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

  async createRecommendationAndAction(_req, _res) {
    try {

      //converting formData strings to integer..
      _req.body.projectId = parseInt(_req.body.projectId);
      _req.body.assessmentIdId = parseInt(_req.body.assessmentId);
      _req.body.clientId = parseInt(_req.body.clientId);
      _req.body.questionId = null;
      _req.body.actDate = _req.body.actDate ? _req.body.actDate : null;
      _req.body.comment = _req.body.comment ? _req.body.comment : null;
      _req.body.assessmentId = parseInt(_req.body.assessmentId);
      _req.body.checklistId = parseInt(_req.body.checklistId);

      let actionRegister = await DB_LAYER.actionregister.create(_req.body)
      let body = {
        text: _req.body.action,
        checklistId: _req.body.checklistId,
        isDeleted: 0
      }
      let checklistRecommendation = await DB_LAYER.checklistrecommendation.create(body);
      _res.status(MESSAGES.SUCCESSFUL.code).send({ checklistRecommendation })

    } catch (_error) {
      LOGGER.logError(_error)
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
    }
  },
  // get all request
  async getAllByChecklistId(_req, _res) {
    try {
      // check if get all or get page
      const { page, size, masterTemplates = true } = _req.query;

      let condition = { checklistId: _req.params.id }   // add conditions here or send condition json from UI (leave blank to get all)

      let OBJ;    // store data in this variable

      if (page && size) {
        const { limit, offset } = PAGE.getPagination(page, size);
        OBJ = await DB_LAYER.checklistrecommendation.getAll([], limit, offset, condition, false)
      } else {
        OBJ = await DB_LAYER.checklistrecommendation.getAll([], 0, 0, condition, false)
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
