const MESSAGES = require('../helpers/messages.service')
const LOGGER = require('../helpers/logger.service')
const CRYPTO = require('../helpers/crypto.service')
const DB_LAYER = require('../orm/index.orm')
const PAGE = require('../helpers/pagination.service')
const DIRECTORY_SERVICE = require('../helpers/directory.service')
var path = require('path')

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

function calculateMaturityLevels(assessment = {}) {

  const maturityFactors = {};
  const maturitySubFactors = {};

  let totalQuestionsCount = 0;
  let totalQuestionsAnswered = 0;
  let sectionQuestionsCount = 0;

  let sectionTotalScore = 0;
  let sectionObtainedScore = 0;

  let subSectionQuestionCount = 0;
  let subSectionObtainedScore = 0;

  assessment.assessmentSection.forEach(section => {
    sectionQuestionsCount = 0;
    sectionTotalScore = 0;
    sectionObtainedScore = 0;

    section.sectionSubsection.forEach(subsection => {

      // subSectionTotalScore = 0;
      subSectionQuestionCount = 0;
      subSectionObtainedScore = 0;

      if (!maturitySubFactors.hasOwnProperty(subsection.title)) maturitySubFactors[subsection.title] = { actual: 0, total: 0, actualPercentage: 0 }

      subsection.subsectionQuestion.forEach(question => {
        if (question.questionAnswer && Array.isArray(question.questionAnswer)) {

          let scoringDataExists = false;
          question.questionAnswer.forEach(answer => {

            if (answer.answerFieldtype.columnIdName.toLowerCase() == 'score') {
              scoringDataExists = true; // tracks if score data exists or not

              if (answer.data != 'N/A') { // check if the answers needs to be considered or not, if N/A data is not considered

                subSectionQuestionCount += 1
                totalQuestionsCount += 1; // Adds to the number of total questions considered if not N/A
                sectionQuestionsCount += 1;

                if (!isNaN(parseFloat(answer.data))) { // if the data is a number, cinsidered as question answered
                  totalQuestionsAnswered += 1
                  sectionObtainedScore += parseFloat(answer.data) // obtained score accumulation per question 
                  subSectionObtainedScore += parseFloat(answer.data)
                }
              }
            }
          })

          if (!scoringDataExists) { // if scoring answer/data has not yet been answered
            subSectionQuestionCount += 1
            totalQuestionsCount += 1
            sectionQuestionsCount += 1
          }
        }
      })

      // Maturity Sub Factors / Subsection wise Data
      maturitySubFactors[subsection.title].total = subSectionQuestionCount * 3;
      maturitySubFactors[subsection.title].actual = subSectionObtainedScore;
      maturitySubFactors[subsection.title].actualPercentage = calculatePercentage(subSectionObtainedScore, subSectionQuestionCount * 3);
    })

    // Maturity Factors / Section wise Data
    sectionTotalScore = sectionQuestionsCount * 3;

    if (!maturityFactors.hasOwnProperty(section.name)) {
      maturityFactors[section.name] = { total: 0, actual: 0, actualPercentage: 0 }
      maturityFactors[section.name].total = sectionTotalScore;
      maturityFactors[section.name].actual = sectionObtainedScore;
      maturityFactors[section.name].actualPercentage = calculatePercentage(sectionObtainedScore, sectionTotalScore);
    }
  })

  return { maturityFactors, maturitySubFactors, totalQuestionsAnswered, totalQuestionsCount }
}

module.exports = {
  // create request
  async create(_req, _res) {
    try {
      const OBJ = await DB_LAYER.assessment.create(_req.body)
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


      const OBJ = await DB_LAYER.assessment.createBulk(_req.body.data)
      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(OBJ)
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  async submitAssessment(_req, _res) {
    try {

      const { answers, subsections, sections } = _req.body;
      const assessmentId = _req.params.id;

      let answerData = ''; subsectionData = '', sectionData = '';

      if (answers) answerData = await DB_LAYER.answer.bulkCreateOrUpdateExisting(answers.data)

      if (subsections) subsectionData = await DB_LAYER.subsection.bulkCreateOrUpdateExisting(subsections.data)

      const assessment = await DB_LAYER.assessment.findOne({ id: assessmentId });

      // calculates the maturity factors and percentages
      const { maturityFactors, maturitySubFactors, totalQuestionsAnswered, totalQuestionsCount } = calculateMaturityLevels(assessment);

      // calculcates the maturity risk ranking for the assessment
      if (assessment.type == 'qhsse') {
        let totalMaturityScore = 0
        Object.keys(maturityFactors).forEach(key => totalMaturityScore += maturityFactors[key].actualPercentage)
        const maturityRiskRanking = totalMaturityScore / 4

        await DB_LAYER.assessment.updateById(assessment.id, { maturityRiskRanking })
      }

      const completionPercentage = (totalQuestionsAnswered / totalQuestionsCount) * 100;

      let status = ''

      if (completionPercentage == 0) status = 'Started'
      else if (completionPercentage > 0 && completionPercentage < 100) status = 'Resumed'
      else if (completionPercentage == 100) status = 'Completed'

      const OBJ = {
        assessmentId,
        status,
        completionPercentage,
        statusDate: new Date(),
      }

      await DB_LAYER.assessmentstatuslog.create(OBJ)

      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send({ answerData, subsectionData })
    }
    catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  /**
   * Bulk Creates Copies of Master Assessments and its related attributes, and Links with the projectId Passed
   * @param {number} projectId 
   * @param {number} assessmentIds 
   * @returns assessments Object
   */
  async createBulkCopyInProject(projectId, assessmentIds = []) {
    try {

      const assessments = await DB_LAYER.assessment.findMany({ id: assessmentIds }, false, [], true); // Fetches all Assessments

      // Iterates throguh all assessments to be copied
      for (const assessment of assessments || []) {

        // Prepares Data for Assessment creation
        const assessmentData = {
          name: assessment.name,
          type: assessment.type || 'orr', // default format type set to orr
          description: assessment.description,
          isMasterTemplate: false,
          projectId,
          isDeleted: false
        };

        const createdAssessment = await DB_LAYER.assessment.create(assessmentData); // Creates Assessment copy

        const fieldTypeData = []; // Prepares an array of all fields' Data 

        for (const field of assessment.assessmentFieldtype || []) {
          fieldTypeData.push({
            name: field.name,
            type: field.type,
            columnIdName: field.columnIdName,
            options: field.options,
            assessmentId: createdAssessment.id,
            isDeleted: false
          });
        }

        await DB_LAYER.fieldtype.createBulk(fieldTypeData); // Bulk Creates new Fields linked to the Assessment

        const reportNarrativeData = [] // Prepares an array of all report narratives

        for (const narrative of assessment.assessmentReportNarrative || []) {
          reportNarrativeData.push({
            columnIdName: narrative.columnIdName,
            name: narrative.name,
            assessmentId: createdAssessment.id,
            type: narrative.type,
            text: narrative.text,
            isDeleted: false,
          })
        }

        await DB_LAYER.reportnarrative.createBulk(reportNarrativeData); // Bulk Creates new Report narratives linked to the assessment

        // Iterates through all Sections of the Assessments
        for (const section of assessment.assessmentSection || []) {

          // Prepares Assessment Data
          const sectionData = {
            assessmentId: createdAssessment.id,
            name: section.name,
            isDeleted: false
          };

          const createdSection = await DB_LAYER.section.create(sectionData); // Creates new Section linked to the assessment

          // Iterates through all Sections of the Assessments
          for (const subsection of section.sectionSubsection || []) {

            // Prepares subsection Data
            const subsectionData = {
              sectionId: createdSection.id,
              title: subsection.title,
              data: subsection.data,
              isDeleted: false
            };

            const createdSubsection = await DB_LAYER.subsection.create(subsectionData); // Creates new Section linked to the assessment

            // Iterates through all existing questions linked to the section
            for (const question of subsection.subsectionQuestion || []) {

              // Prepares Question Data to be created
              const questionData = {
                sectionId: createdSection.id,
                subsectionId: createdSubsection.id,
                title: question.title,
                isDeleted: false,
              };

              await DB_LAYER.question.create(questionData); // Creates new Question
            }
          }
        }
      }

      return assessments;
    }
    catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      throw _error;
    }
  },

  // update by id request
  async updateById(_req, _res) {
    try {

      if ('overallTargets' in _req.body) {
        _req.body.overallTargets = JSON.stringify(_req.body.overallTargets);
      }
      if ('individualTargets' in _req.body) {
        _req.body.individualTargets = JSON.stringify(_req.body.individualTargets);
      }
      await DB_LAYER.assessment.update({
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

      const OBJ = await DB_LAYER.assessment.getOne(condition)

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

      if (masterTemplates == 'true') condition.isMasterTemplate = true // check to add any master assessment template

      let OBJ;    // store data in this variable

      if (page && size) {
        const { limit, offset } = PAGE.getPagination(page, size);
        OBJ = await DB_LAYER.assessment.getAll([], limit, offset, condition, false)
      } else {
        OBJ = await DB_LAYER.assessment.getAll([], 0, 0, condition, false)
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
      await DB_LAYER.assessment.softDeleteByCondition({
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
      await DB_LAYER.assessment.deleteByCondition({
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
