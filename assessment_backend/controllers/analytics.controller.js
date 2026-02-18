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

const isPastDate = (dateToBeChecked) => {
  const givenDate = new Date(dateToBeChecked);

  if (isNaN(givenDate.getTime())) return false; // checks if given date is valid

  const currentDate = new Date();

  return givenDate < currentDate
}

/** Dependency Handler for Maturity Factors 
 * Returns the appropriate dependency object to be processed
 */
const getMaturityFactorsDependency = (assessmentType) => {

  const maturityFactorsDependency = {
    orr: {
      'OPS READINESS': { actual: 0, total: 0, actualPercentage: 0 },
      'ENGINEERING READINESS': { actual: 0, total: 0, actualPercentage: 0 },
      'MAINTENANCE READINESS': { actual: 0, total: 0, actualPercentage: 0 },
      'LABORATORY READINESS': { actual: 0, total: 0, actualPercentage: 0 },
    },
    qhsse: {
      'Systems': { actual: 0, total: 0, actualPercentage: 0 },
      'Quality': { actual: 0, total: 0, actualPercentage: 0 },
      'Leadership': { actual: 0, total: 0, actualPercentage: 0 },
      'Culture': { actual: 0, total: 0, actualPercentage: 0 },
    },
    projectManagement: {
      'Operational': { actual: 0, total: 0, actualPercentage: 0 },
      'Quality': { actual: 0, total: 0, actualPercentage: 0 },
      'Human Impact': { actual: 0, total: 0, actualPercentage: 0 },
      'Procurement': { actual: 0, total: 0, actualPercentage: 0 },
    },
    operationalExecution: {
      'Quality': { actual: 0, total: 0, actualPercentage: 0 },
      'Procurement': { actual: 0, total: 0, actualPercentage: 0 },
      'Operational': { actual: 0, total: 0, actualPercentage: 0 },
      'Human Impact': { actual: 0, total: 0, actualPercentage: 0 },
    },
    dueDiligence: {
      'Srategy': { actual: 0, total: 0, actualPercentage: 0 },
      'Financial & Legal': { actual: 0, total: 0, actualPercentage: 0 },
      'Functional Support': { actual: 0, total: 0, actualPercentage: 0 },
      'Operational': { actual: 0, total: 0, actualPercentage: 0 },
    }
  }

  if (maturityFactorsDependency.hasOwnProperty(assessmentType))
    return maturityFactorsDependency[assessmentType];
  else
    throw new Error('Assessment Type not supported')

}

/** Naming Map for shorter names */
const shortNameLabels = {
  'OPS READINESS': 'OPS READINESS',
  'ENGINEERING READINESS': 'ENG READINESS',
  'MAINTENANCE READINESS': 'MAINTENANCE READINESS',
  'LABORATORY READINESS': 'LAB READINESS',
  'Systems': 'Systems',
  'Quality': 'Quality',
  'Leadership': 'Leadership',
  'Culture': 'Culture',
  'Operational': 'Operational',
  'Human Impact': 'Human Impact',
  'Procurement': 'Procurement',
  'Srategy': 'Srategy',
  'Financial & Legal': 'Fin. Legal',
  'Functional Support': 'Func. Support',
}

module.exports = {

  /**
   * Method to process and create action items and maturity Levels data for doughnut chart and bar chart.
   * @param {string} assessmentId 
   * @returns 
   */
  async fetchAnalyticsMetrics(assessmentId) {

    let data = {};

    const assessment = await DB_LAYER.assessment.findOne({ id: assessmentId });

    let totalQuestionsCount = 0;
    let totalQuestionsAnswered = 0;
    let sectionQuestionsCount = 0;

    let sectionTotalScore = 0;
    let sectionObtainedScore = 0;

    let subSectionQuestionCount = 0;
    let subSectionObtainedScore = 0;

    const maturityPercentageLevels = {
      'Resilient': 100, 'Proactive': 80, 'Compliant': 60, 'Reactive': 40, 'Vulnerable': 20
    }

    let maturityFactors = getMaturityFactorsDependency(assessment.type)

    let maturitySubFactors = {};

    data.factorsTable = [];
    data.maturityLevelTable = { columnNames: [], columnData: [] };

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

        data.factorsTable.push({ // OR Factos Data Table Data
          section: section.name,
          subSection: subsection.title,
          total: subSectionQuestionCount * 3,
          obtainedScore: subSectionObtainedScore,
          percentage: calculatePercentage(subSectionObtainedScore, subSectionQuestionCount * 3)
        })

        // Maturity Sub Factors / Subsection wise Data
        maturitySubFactors[subsection.title].total = subSectionQuestionCount * 3;
        maturitySubFactors[subsection.title].actual = subSectionObtainedScore;
        maturitySubFactors[subsection.title].actualPercentage = calculatePercentage(subSectionObtainedScore, subSectionQuestionCount * 3);
      })

      // Maturity Factors / Section wise Data
      sectionTotalScore = sectionQuestionsCount * 3;
      if (maturityFactors.hasOwnProperty(section.name)) {
        maturityFactors[section.name].total = sectionTotalScore;
        maturityFactors[section.name].actual = sectionObtainedScore;
        maturityFactors[section.name].actualPercentage = calculatePercentage(sectionObtainedScore, sectionTotalScore);
      }
    })

    /**  Maturity Levels Data Table Preparation */
    data.maturityLevelTable.columnNames.push('MATURITY LEVEL') // Column Names
    Object.keys(maturityFactors).forEach(labelKey => data.maturityLevelTable.columnNames.push(labelKey));

    let actualMaturityLevelData = []; // Column Data
    actualMaturityLevelData.push('Actual')
    Object.values(maturityFactors).forEach(processedData => actualMaturityLevelData.push(processedData.actualPercentage)) // Pushes Percentage into column data
    data.maturityLevelTable.columnData.push(actualMaturityLevelData);

    Object.keys(maturityPercentageLevels).forEach(orKeyLabel => {
      let orProcessedData = [];
      orProcessedData.push(orKeyLabel);
      Object.keys(maturityFactors).forEach(orKey => orProcessedData.push(maturityPercentageLevels[orKeyLabel]))
      data.maturityLevelTable.columnData.push(orProcessedData);
    })

    // Assessment Progress Status
    data.status = 'notstarted'
    if (totalQuestionsAnswered > 0) data.status = 'started' // Assessment Progress Status

    data.completionPercentage = calculatePercentage(totalQuestionsAnswered, totalQuestionsCount).toFixed(0) // assessment completion percentage

    // Radar Chart Data: Compliant vs Actual Data Preparation
    data.radarChart = {
      datasets: [],
      labels: Object.keys(maturityFactors).map(fulName => shortNameLabels[fulName])
    }

    // Forms dataset for all maturiy levels other the actual
    Object.keys(maturityPercentageLevels).forEach(maturityKey => {
      data.radarChart.datasets.push({
        label: `${maturityKey} (${maturityPercentageLevels[maturityKey]})`,
        data: Array(Object.keys(maturityFactors).length).fill(maturityPercentageLevels[maturityKey]),
        fill: true,
      })
    })

    // Forms actual dataset
    data.radarChart.datasets.push({
      label: 'Actual',
      data: Object.values(maturityFactors).map(factor => factor.actualPercentage),
      fill: true,
    })


    /***********Bar Chart Data: Actual vs Compliant Data (Inidividual) Processing ************/
    data.barChartIndividual = {
      datasets: [],
      labels: Object.keys(maturitySubFactors) // Pushes label from the object
    }

    // Bar Chart Actual Data Individual
    data.barChartIndividual.datasets.push({
      label: 'Score',
      data: Object.values(maturitySubFactors).map(factor => factor.actualPercentage),
      backgroundColor: 'rgba(255, 79, 0, 0.3)',
      borderWidth: 1,
      borderColor: 'rgba(255, 79, 0, 1)',
      stack: 'actual',
      type: 'bar',
    })

    // Bar Chart Individual Obtained Score trend line
    data.barChartIndividual.datasets.push({
      label: 'Obtained Overall Score',
      data: Object.values(maturitySubFactors).map(factor => factor.actualPercentage),
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      borderColor: 'rgba(0, 0, 0, 0.8)',
      borderWidth: 2,
      fill: false,
      stack: 'trend',
      type: 'line',
      spanGaps: true,
    })

    // Bar Chart Individual Target Score trend line
    data.barChartIndividual.datasets.push({
      label: 'Target Score',
      data: Array(Object.values(maturitySubFactors).length).fill(null),
      backgroundColor: 'rgba(255, 90, 31, 0.5)',
      borderColor: 'rgba(255, 90, 31, 0.8)',
      borderWidth: 2,
      fill: false,
      stack: 'target',
      type: 'line',
      spanGaps: true,
    })

    /***********Bar Chart Data: Actual vs Compliant Data (Combined) Processing ************/
    data.barChartCombined = {
      datasets: [],
      labels: Object.keys(maturityFactors) // Pushes label from the object
    }

    // Bar chart Combined Data Bars
    data.barChartCombined.datasets.push({
      label: 'Score',
      data: Object.values(maturityFactors).map(factor => factor.actualPercentage),
      backgroundColor: 'rgba(255, 79, 0, 0.3)',
      borderWidth: 1,
      borderColor: 'rgba(255, 79, 0, 1)',
      stack: 'actual',
      type: 'bar',
    })

    // Bar Chart Combined Obtained Score trend line
    data.barChartCombined.datasets.push({
      label: 'Obtained Overall Score',
      data: Object.values(maturityFactors).map(factor => factor.actualPercentage),
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      borderColor: 'rgba(0, 0, 0, 0.8)',
      borderWidth: 2,
      fill: false,
      stack: 'trend',
      type: 'line',
      spanGaps: true,
    })

    // Bar Chart Combined Target Score trend line
    data.barChartCombined.datasets.push({
      label: 'Target Score',
      data: Array(Object.values(maturityFactors).length).fill(null),
      backgroundColor: 'rgba(255, 90, 31, 0.5)',
      borderColor: 'rgba(255, 90, 31, 0.8)',
      borderWidth: 2,
      fill: false,
      stack: 'target',
      type: 'line',
      spanGaps: true,
    })

    /*********** Doughnut Chart Action Data Processing ************/
    data.doughnutChart = {
      datasets: [0, 0, 0], labels: ['Raised', 'In Review', 'Overdue'],
    }

    // Action Items analytics
    const actions = await DB_LAYER.actionregister.findMany({ assessmentId })// fetches all actionregisters by assessmentId

    actions.forEach(action => {

      switch (action.status) {
        case 'open':
          data.doughnutChart.datasets[0] += 1;
          break;
        case 'inreview':
          data.doughnutChart.datasets[1] += 1;
          break;
        default:
          break;
      }

      if (isPastDate(action.doDate))
        data.doughnutChart.datasets[2] += 1; // calculates dates overdue

    })

    data = { ...data, totalQuestionsAnswered, totalQuestionsCount } // adds additional field to object

    return data;
  },

  /**
   * Creates Analytics Data Related to ORR Assessment
   */
  async getOrrAnalyticsOverview(_req, _res) {
    try {

      const { assessmentId } = _req.params

      const data = await module.exports.fetchAnalyticsMetrics(assessmentId);

      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(data)
    }
    catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  /**
 * Creates Analytics Data Related to QHSSSE Assessment
 */
  async getQhsseAnalyticsOverview(_req, _res) {
    try {

      const { assessmentId } = _req.params

      const data = await module.exports.fetchAnalyticsMetrics(assessmentId);

      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(data)
    }
    catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  /**
  * Creates Analytics Data Related to Due Diligence Assessment
  */
  async getDueDiligenceAnalyticsOverview(_req, _res) {
    try {

      const { assessmentId } = _req.params

      const data = await module.exports.fetchAnalyticsMetrics(assessmentId);

      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(data)
    }
    catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  /**
  * Creates Analytics Data Related to Project Management Assessment
  */
  async getProjectManagementAnalyticsOverview(_req, _res) {
    try {

      const { assessmentId } = _req.params

      const data = await module.exports.fetchAnalyticsMetrics(assessmentId);

      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(data)
    }
    catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  /**
  * Creates Analytics Data Related to Operation Execution Assessment
  */
  async getOperationExecutionAnalyticsOverview(_req, _res) {
    try {

      const { assessmentId } = _req.params

      const data = await module.exports.fetchAnalyticsMetrics(assessmentId);

      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(data)
    }
    catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  /**
 * Fetches Client Dashboard analytics
 */
  async getClientDashboardAnlytics(_req, _res) {
    try {

      const { clientId } = _req.body // gets client id

      let data = {
        actions: {},
        maturityRiskRanking: 0,
      };

      data.actions = { raised: 0, inReview: 0, overdue: 0, closed: 0, unAssigned: 0 } // creates object for actions 

      const actions = await DB_LAYER.actionregister.findMany({ clientId }) // fetches all action registers

      // Iterates through actions and gets the count of actions raised and in review
      actions.forEach(action => {

        switch (action.status) {
          case 'open':
            data.actions.raised += 1;
            break;
          case 'inreview':
            data.actions.inReview += 1;
            break;
          case 'closed':
            data.actions.closed += 1;
          default:
            data.actions.unAssigned += 1;
            break;
        }

        if (isPastDate(action.doDate))
          data.actions.overdue += 1; // calculates dates overdue

      })

      //maturity risk ranking for the client
      let maturityAssessment = {};
      const projects = await DB_LAYER.project.getAllAssessmentsForAProject({ clientId: clientId, isDeleted: 0 });

      for (const project of projects) {
        maturityAssessment = project.projectAssessment.find((assessment) => assessment.type === 'qhsse');
        if (maturityAssessment) {
          found = true;
          break;
        }
      }

      if (maturityAssessment) data.maturityRiskRanking = maturityAssessment.maturityRiskRanking;


      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(data)
    }
    catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

}
