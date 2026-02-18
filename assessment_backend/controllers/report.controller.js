const MESSAGES = require('../helpers/messages.service')
const LOGGER = require('../helpers/logger.service')
const CRYPTO = require('../helpers/crypto.service')
const DB_LAYER = require('../orm/index.orm')
const PAGE = require('../helpers/pagination.service')
const DIRECTORY_SERVICE = require('../helpers/directory.service')
var path = require('path')
const fs = require('fs');
const Sequelize = require('sequelize')
const op = Sequelize.Op
const { getTemplatedDefinition } = require('../helpers/templateHandler.service');
const { generateAndSavePdf } = require('../helpers/pdfhandler.service')

const observationFieldColumnIdName = 'observation'

// file mime type allowed
const fileMimeTypeAllowed = {
  docs: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  images: ['image/jpeg', 'image/png'],
};


// path where the PDF Reports will be saved
const generatedReportsDirectory = path.normalize(path.join(__dirname, '..', 'public', 'report'));

const sanitize = (str) => str.replace(/[^a-zA-Z0-9_-]/g, '').replace(/\./g, '_'); // Remove unwanted characters and replace periods with underscores

module.exports = {
  // create request
  async create(_req, _res) {
    try {


      const OBJ = await DB_LAYER.report.create(_req.body)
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


      const OBJ = await DB_LAYER.report.createBulk(_req.body.data)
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


      await DB_LAYER.report.update({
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

      const OBJ = await DB_LAYER.report.getOne(condition)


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

      let condition = {} // add conditions here or send condition json from UI (leave blank to get all)

      let OBJ;  // store data in this variable

      if (page && size) {
        const { limit, offset } = PAGE.getPagination(page, size);
        OBJ = await DB_LAYER.report.getAll([], limit, offset, condition)
      } else {
        OBJ = await DB_LAYER.report.getAll([], 0, 0, condition)
      }



      // Send success response
      _res.status(MESSAGES.SUCCESSFUL.code).send(OBJ)
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  // Generic Handler for Data Preparation for all types of data for Assessment
  async prepareAssessmentReportData(rawData) {

    const { assessmentId, files = [], assessmentName } = rawData;

    // fetches the assessment
    const assessment = await DB_LAYER.assessment.getOneWithReportAttributes(assessmentId)

    // for report narratives
    let reportData = {
      title: assessmentName,
      narratives: [],
      actionLogs: [],
      observations: [],
    }

    // Creates Narrative key map
    if (Array.isArray(assessment.assessmentReportNarrative)) {
      assessment?.assessmentReportNarrative?.forEach(narrative => {
        if (!reportData.hasOwnProperty(narrative.columnIdName)) {
          reportData.narratives.push({
            name: narrative.name,
            text: narrative.text || ''
          })
        }
      })
    }

    // Creates Action Logs key map
    if (Array.isArray(assessment.AssessmentActionRegister)) {
      assessment?.AssessmentActionRegister?.forEach(actionregister => {
        const obj = {
          source: actionregister.source || '-',
          action: actionregister.action || '-',
          priority: actionregister.priority || '-',
        }
        reportData.actionLogs.push(obj)
      })
    }

    /** Images Data */
    reportData.images = {
      coverImage: {},
      maturityGraphs: [],
      photoLogImages: [],
      documentReferences: [],
    }

    //document references
    //reportData.documents = []

    // Creates the Observations and its question's keys
    assessment?.assessmentSection.forEach(section => {
      section.sectionQuestion.forEach(question => {

        // Observations data
        question.questionAnswer.forEach(answer => {
          if (answer.answerFieldtype.columnIdName == observationFieldColumnIdName && answer.data !== '') {
            reportData.observations.push({
              question: question.title,
              observation: answer.data
            })
          }
        })

        // Photo Log images
        question.questionMediafile.forEach(mediaFile => {
          // checks if media file exists in directory
          if (fs.existsSync(path.join(process.cwd(), 'public', 'mediafile', assessment.id.toString(), mediaFile.systemFileName))) {
            let fileMimeType = mediaFile.type;
            if (fileMimeTypeAllowed.docs.includes(fileMimeType)) {
              reportData.images.documentReferences.push({
                fileName: mediaFile.title,
                caption: mediaFile.caption || '',
              })
            }
            else {
              reportData.images.photoLogImages.push({
                path: path.join(__dirname, '..', 'public', 'mediafile', assessment.id.toString(), mediaFile.systemFileName),
                caption: mediaFile.caption || '',
              })
            }
          }
        })

      })
    })

    // Adds screenshot files received from the client, to the object
    if (Array.isArray(files)) {
      files.forEach(screenshotFile => {
        reportData.images.maturityGraphs.push({
          path: path.join(__dirname, '..', 'public', 'temp', screenshotFile.filename),
          title: screenshotFile.originalname.split('.')[0]
        })
      })
    }

    // Cover Image
    reportData.images.coverImage = { path: path.join(__dirname, '..', 'public', 'assets', 'orr-cover.png'), };
    reportData.images.methodologyCover = { path: path.join(__dirname, '..', 'public', 'assets', 'methodology-cover.png'), };

    return reportData;
  },

  /** Processes data for ORR HTML Report Template */
  async getORRtemplateData(rawData) {

    const data = await this.prepareAssessmentReportData(rawData);
    return data;

  },

  /** Processes data for QHSSE HTML Report Template */
  async getQHSSEtemplateData(rawData) {
    const data = await this.prepareAssessmentReportData(rawData);

    return data;
  },

  /** Processes data for Due Dilligence HTML Report Template */
  async getDUEDILIGENCEtemplateData(rawData) {
    const data = await this.prepareAssessmentReportData(rawData);

    return data;
  },

  /** Processes data for Project Management HTML Report Template */
  async getPROJECTMANAGEMENTtemplateData(rawData) {
    const data = await this.prepareAssessmentReportData(rawData);

    return data;
  },

  /** Processes data for Operational Execution HTML Report Template */
  async getOPERATIONALEXECUTIONtemplateData(rawData) {
    const data = await this.prepareAssessmentReportData(rawData);

    return data;
  },

  /**
   * Handlers Report Generation request and responds with generated report
   * @param {Request} _req 
   * @param {Response} _res 
   */
  async generateAssessmentReport(_req, _res) {
    try {

      const { assessmentId } = _req.params

      const clientId = _req.body.clientId
      const projectId = _req.body.projectId


      // gets report type from query params
      const assessment = await DB_LAYER.assessment.findOne({ id: assessmentId }, false, false, false)

      if (!assessment) throw new Error('Assessment could not be fetched');

      const type = assessment.type;
      const name = assessment.name;

      // validates report type
      const isValidReportType = () => {
        const validReportTypes = ['orr', 'qhsse']
        return (validReportTypes.includes(type))
      }

      // responds back with error if invalid type
      if (!isValidReportType()) throw new Error('Invalid Report Type');

      // processes data here
      const methodToProcessData = `get${type.toUpperCase()}templateData`

      // dynamically calls respective data processing method for report data
      const data = await module.exports[`${methodToProcessData}`]({ assessmentId, files: _req.files, assessmentName: name });

      // gets serialized/processed HTML from the HTML template
      const pdfTemplate = await getTemplatedDefinition(type, data)

      // Saves pdf in the directory and returns the blob
      const fileName = `${new Date().toISOString().replace('.', '_')}.pdf`
      const generatedReportPath = await generateAndSavePdf(pdfTemplate, fileName, generatedReportsDirectory);

      // Helper method to clear all temporary files in the server
      const clearTemporaryFiles = () => {
        const directoryPath = path.join(__dirname, '..', 'public', 'temp')
        _req.files.forEach(file => {
          const filePath = directoryPath + '/' + file.filename
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath)
          }
        })
      }

      //save the report record to db
      let day = new Date().getDay();
      let month = new Date().getMonth();
      let year = new Date().getFullYear();
      let reportRecord = {
        clientId: clientId,
        fileName: fileName,
        reportName: `${type.toUpperCase()}_${day}_${month}_${year}`,
        projectId: projectId,
        type: 'assessment',
        isDeleted: 0,
      }
      await DB_LAYER.report.create(reportRecord)


      // Sets headers for sending PDF file
      _res.setHeader('Content-Disposition', `attachment; filename=${fileName}`);
      _res.setHeader('Content-Type', 'application/pdf');

      // Send the PDF as a blob
      _res.sendFile(generatedReportPath, (err) => {
        if (err) {
          LOGGER.logError(err)
          _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(err)
        }
        else {
          console.log('File Sent: ', fileName)
        }
        clearTemporaryFiles(); //  Clears temporary files
      });
    }
    catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  //generic method for all
  async prepareChecklistReportData(rawData) {

    const { checklist } = rawData;

    // for report narratives
    let reportData = {
      checklist: {},
      questions: [],
      observations: [],
      recommendations: [],
    }

    reportData.checklist = { ...checklist.get() }

    if (Array.isArray(checklist.checklistQuestions)) {
      checklist.checklistQuestions.forEach(question => {
        reportData.questions.push({
          title: question.title,
          oneMonthPmFrequency: question.oneMonthPmFrequency || false,
          threeMonthPmFrequency: question.threeMonthPmFrequency || false,
          sixMonthPmFrequency: question.sixMonthPmFrequency || false,
          twelveMonthPmFrequency: question.twelveMonthPmFrequency || false,
          status: question.status || '',
        })
      })
    }

    if (Array.isArray(checklist.checklistObservations)) {
      checklist.checklistObservations.forEach(observation => {

        if (observation.observation && observation.observation !== '') {
          reportData.observations.push({ observation: observation.observation || '' })
        }
      })
    }

    if (Array.isArray(checklist.checklistRecommendations)) {
      checklist.checklistRecommendations.forEach(recommendation => {

        if (recommendation.text && recommendation.text !== '') {
          reportData.recommendations.push({
            recommendation: recommendation.text || '',
          })
        }

      })
    }

    return reportData;
  },

  /** Processes data for Pump HTML Report Template */
  async getPUMPChecklisttemplateData(rawData) {

    const data = await this.prepareChecklistReportData(rawData);
    return data;

  },

  /**
     * Handlers Report Generation request and responds with generated report
     * @param {Request} _req 
     * @param {Response} _res 
     */
  async generateChecklistReport(_req, _res) {
    try {

      const { checklistId } = _req.params

      // gets report type from query params
      const checklist = await DB_LAYER.checklist.findOne({ id: checklistId })

      if (!checklist) throw new Error('Checklist could not be fetched');

      const type = checklist.type;

      // validates report type
      const isValidReportType = () => {
        const validReportTypes = ['pump']
        return (validReportTypes.includes(type))
      }

      // responds back with error if invalid type
      if (!isValidReportType()) throw new Error('Invalid Report Type');

      // processes data here
      const methodToProcessData = `get${type.toUpperCase()}ChecklisttemplateData`

      // dynamically calls respective data processing method for report data
      const data = await module.exports[`${methodToProcessData}`]({ checklist });

      // gets serialized/processed HTML from the HTML template
      const pdfTemplate = await getTemplatedDefinition(type, data)

      // Saves pdf in the directory and returns the blob
      const currentDate = new Date();
      const fileName = `checklist_${type}_${currentDate.getFullYear()}_${currentDate.getMonth() + 1}_${currentDate.getDate()}.pdf`
      const checklistDirectory = path.normalize(path.join(__dirname, '..', 'public', 'report'));
      const generatedReportPath = await generateAndSavePdf(pdfTemplate, fileName, checklistDirectory);

      //make a record for checklist in report table..
      let day = new Date().getDay();
      let month = new Date().getMonth();
      let year = new Date().getFullYear();
      let checklistReportRecord = {
        clientId: checklist.dataValues.checklistProject.dataValues.clientId,
        projectId: checklist.projectId,
        fileName: fileName,
        reportName: `${type.toUpperCase()}_${day}_${month}_${year}`,
        type: 'checklist',
        isDeleted: 0,
      }
      const reportRecord = await DB_LAYER.report.create(checklistReportRecord);

      // Helper method to clear all temporary files in the server
      const clearTemporaryFiles = () => {
        const directoryPath = path.join(__dirname, '..', 'public', 'temp')
        _req.files.forEach(file => {
          const filePath = directoryPath + '/' + file.filename
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath)
          }
        })
      }

      // Sets headers for sending PDF file
      _res.setHeader('Content-Disposition', `attachment; filename=${fileName}`);
      _res.setHeader('Content-Type', 'application/pdf');

      // Send the PDF as a blob
      _res.sendFile(generatedReportPath, (err) => {
        if (err) {
          LOGGER.logError(err)
          _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(err)
        }
        else {
          console.log('File Sent: ', fileName)
        }
        // clearTemporaryFiles(); //  Clears temporary files
      });
    }
    catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },



  // soft delete by id request
  async deleteSoft(_req, _res) {
    try {
      await DB_LAYER.report.softDeleteByCondition({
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
      await DB_LAYER.report.deleteByCondition({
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

  async getProcessedData(_req, _res) {
    try {

      //getting action logs
      let condition = {
        assessmentId: _req.params.id
      }

      const AllObjects = await DB_LAYER.reportnarrative.getAll(['isDeleted', 'updatedAt', 'createdAt'], 0, 0, condition)
      let OBJ = {};

      AllObjects.forEach(narrative => {
        if (!OBJ.hasOwnProperty(narrative.columnIdName)) {
          OBJ[narrative.columnIdName] = narrative.text
        }
      })

      condition = {
        assessmentId: _req.params.id,
        isDeleted: 0,
      }

      const actionRegisters = await DB_LAYER.actionregister.getAll([], 0, 0, condition)
      const actionLogs = []
      actionRegisters.forEach(actionregister => {
        var obj = {
          source: actionregister.source,
          action: actionregister.action,
          priority: actionregister.priority,
        }
        actionLogs.push(obj)
      })
      OBJ.actionLogs = actionLogs

      //getting oberservations
      const fieldTypeIds = [];
      const sectionIds = [];
      const Observations = []

      condition = {
        assessmentId: _req.params.id,
        columnIdName: 'observation',
        isDeleted: 0,
      }

      //get all fieldtypes and filter there ids
      const fieldTypes = await DB_LAYER.fieldtype.getAll([], 0, 0, condition)
      fieldTypes.forEach(element => {
        fieldTypeIds.push(element.id)
      });

      condition = {
        assessmentId: _req.params.id,
        isDeleted: 0,
      }

      //get all questions related to that assessment
      const sections = await DB_LAYER.section.getAll([], 0, 0, condition)

      sections.forEach((element) => {
        sectionIds.push(element.id)
      })

      condition = {
        sectionId: {
          [op.or]: sectionIds
        },
        isDeleted: 0,
      }

      const questions = await DB_LAYER.question.getAll([], 0, 0, condition)
      questions.forEach((question) => {
        question.questionAnswer.forEach((answer) => {
          if (fieldTypeIds.includes(answer.fieldtypeId) && answer.data != "") {
            var obj = {
              question: question.title,
              observation: answer.data,
            }
            Observations.push(obj)
          }
        })
      })

      OBJ.observations = Observations
      // Send success response
      _res.status(MESSAGES.SUCCESSFUL.code).send(OBJ)
    } catch (_error) {
      LOGGER.logError(_error)
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
    }
  },

  async attachToReport(_req, _res) {
    try {

      let fileData = {
        clientId: _req.body.clientId,
        fileName: _req.file.filename,
        reportName: _req.body.reportName,
        projectId: _req.body.projectId,
        isDeleted: false,
      }

      const obj = await DB_LAYER.report.create(fileData);

      // Send success response
      //obj['uploadSuccess'] = _req.body.uploadSuccess
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(obj)
    }
    catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },
  async downloadReportById(_req, _res) {
    try {

      let isFileOnTheServer;
      let basePath;
      const FILE = await DB_LAYER.report.getOne({ id: _req.params.id })

      if (!FILE) return _res.status(MESSAGES.RESOURCE_NOT_FOUND.code).send(MESSAGES.RESOURCE_NOT_FOUND) //Error Response if no file found


      isFileOnTheServer = fs.existsSync(path.join(__dirname, '../public/report', FILE.fileName)); //Check if that file also exist on server directory
      basePath = '../public/report';

      if (!isFileOnTheServer) return _res.status(MESSAGES.RESOURCE_NOT_FOUND.code).send(MESSAGES.RESOURCE_NOT_FOUND)

      // const clientId = FILE.clientId.toString();
      // const projectId = FILE.projectId.toString();
      const fileName = FILE.fileName;

      const filePath = path.join(__dirname, basePath, fileName);

      _res.sendFile(filePath, (err) => {
        if (err) {
          LOGGER.logError(err)
          _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(err)
        }
        else {
          console.log('File Sent: ', fileName, filePath)
        }
      });
    } catch (_error) {
      LOGGER.logError(_error)
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
    }
  },

}
