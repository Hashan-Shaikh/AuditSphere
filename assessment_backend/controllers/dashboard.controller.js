const MESSAGES = require('../helpers/messages.service')
const LOGGER = require('../helpers/logger.service')
const CRYPTO = require('../helpers/crypto.service')
const DB_LAYER = require('../orm/index.orm')
const PAGE = require('../helpers/pagination.service')
const DIRECTORY_SERVICE = require('../helpers/directory.service')
var path = require('path')
const db = require('../models/index')
const Op = db.Sequelize.Op


const isOverdue = (actionDate) => {
    return actionDate < new Date() ? true : false
}


module.exports = {
    // create request
    async getDashboardStats(_req, _res) {
        try {

            //Statistics to be returned
            const stats = {
                totalActiveProj: 0,
                totalActiveAssessments: 0,
                totalCompAssessments: 0,
                actionsOverdue: 0,
                actionsOpen: 0,
            }

            // Fetch all the promises concurrently using Promise.all
            const [activeClients, activeActions, activeProjects, completedAssessments] = await Promise.all([
                DB_LAYER.client.getAll([], 0, 0, { isDeleted: 0, isActive: true })
                    .then((_result) => { return _result.length }),

                DB_LAYER.actionregister.getAll([], 0, 0, { isDeleted: false, status: { [Op.in]: ['open', 'inreview'] } }),
                // .then((_result) => { return _result.length }),

                DB_LAYER.project.getAllAssessments([], 0, 0, { }, false),
                    // .then((_result) => { return _result.length }),

                DB_LAYER.assessmentstatuslog.getAllDistinct([], { completionPercentage: { [Op.gte]: 100.00 } })
                    .then((_result) => { return _result.length }),
            ]);

            if (Array.isArray(activeActions)) {
                activeActions.forEach(actionRegister => {

                    if (actionRegister.status == 'open' || actionRegister.status == 'inreview') {
                        if (isOverdue(actionRegister.planDate)) stats.actionsOverdue += 1
                    }

                    if (actionRegister.status == 'open') {
                        stats.actionsOpen += 1
                    }
                })
            }

            let activeAssessments = 0;

            activeProjects.forEach(project => {
                activeAssessments += project.projectAssessment.length
            })

            stats.activeClients = activeClients;
            stats.totalActiveAssessments = activeAssessments;
            stats.totalCompAssessments = completedAssessments;

            // Send success response
            _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(stats);

        } catch (_error) {
            LOGGER.logError(_error)
            MESSAGES.INTERNAL_SERVER_ERROR.details = _error
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
        }
    },

    async getClientsStats(_req, _res) {
        try {
            const stats = {
                /** No. of Assessments */
                totalAssessmentsByClient: { dataset: [{ name: 'Total Assessments', data: [] }], labels: [] },

                /** Current Risk Rankings */
                currentRiskRankings: { dataset: [{ name: 'Risk Ranking', data: [] }], labels: [] },

                /** Current Risk Rankings */
                actionsByClients: {
                    open: { dataset: [{ name: 'Actions Open', data: [] }], labels: [] },
                    inreview: { dataset: [{ name: 'Actions In Review', data: [] }], labels: [] },
                    overdue: { dataset: [{ name: 'Actions Overdue', data: [] }], labels: [] }
                },

                actionsByStatus: { data: [], labels: [] },
                openActionsByPriority: { data: [], labels: [] },
                inreviewActionsByPriority: { data: [], labels: [] },
                overdueActionsByPriority: { data: [], labels: [] },

            };

            const getActionPriority = (priorityKey) => {
                let priority = '';
                priorityKey = priorityKey.toString();
                switch (priorityKey) {
                    case '1':
                        priority = 'low'
                        break;
                    case '2':
                        priority = 'medium'
                        break;
                    case '3':
                        priority = 'high'
                        break;
                    default:
                        priority = 'unassigned'
                        break;
                }
                return priority;
            }

            const clients = await DB_LAYER.client.getAssessmentsForAllClients();

            let actions = { open: 0, overdue: 0, closed: 0 }
            let actionsByStatus = { open: 0, inreview: 0, overdue: 0, unassigned: 0 }
            let openActionsByPriority = { high: 0, medium: 0, low: 0, unassigned: 0 }
            let inreviewActionsByPriority = { high: 0, medium: 0, low: 0, unassigned: 0 }
            let overdueActionsByPriority = { high: 0, medium: 0, low: 0, unassigned: 0 }

            clients.forEach(client => {
                totalAssessmentsOfClient = 0;

                stats.totalAssessmentsByClient.labels.push(client.name);
                stats.currentRiskRankings.labels.push(client.name);

                let clientRankingFound = false
                let maturityAssessmentFound = null

                client.clientProject.forEach(project => {
                    totalAssessmentsOfClient += project.projectAssessment.length || 0

                    if (!clientRankingFound) {
                        maturityAssessmentFound = project.projectAssessment.find(assessment => assessment.type == 'qhsse')
                        if (maturityAssessmentFound) clientRankingFound = true;
                    }
                })

                actions = { open: 0, inreview: 0, overdue: 0 }

                if (Array.isArray(client.clientActionRegister)) {
                    client.clientActionRegister.forEach(actionRegister => {

                        const actionStatus = actionRegister.status ? actionRegister.status : 'unassigned'
                        if (actionStatus !== 'closed') {
                            if (!actionsByStatus.hasOwnProperty(actionStatus)) actionsByStatus[actionStatus] = 0
                            actionsByStatus[actionStatus] += 1
                        }

                        if (actionRegister.status == 'open') {
                            actions.open += 1
                            openActionsByPriority[getActionPriority(actionRegister.priority)] += 1
                            if (isOverdue(actionRegister.planDate)) {
                                overdueActionsByPriority[getActionPriority(actionRegister.priority)] += 1
                                actionsByStatus['overdue'] += 1
                                actions.overdue += 1
                            }
                        }
                        else if (actionRegister.status == 'inreview') {
                            actions.inreview += 1
                            inreviewActionsByPriority[getActionPriority(actionRegister.priority)] += 1
                            if (isOverdue(actionRegister.planDate)) {
                                overdueActionsByPriority[getActionPriority(actionRegister.priority)] += 1
                                actionsByStatus['overdue'] += 1
                                actions.overdue += 1
                            }
                        }
                        else if (actionRegister.status == 'closed') { }
                    })
                }

                if (actions.open > 0) {
                    stats.actionsByClients.open.labels.push(client.name)
                    stats.actionsByClients.open.dataset[0].data.push(actions.open)
                }

                if (actions.inreview > 0) {
                    stats.actionsByClients.inreview.labels.push(client.name)
                    stats.actionsByClients.inreview.dataset[0].data.push(actions.inreview)
                }

                if (actions.overdue > 0) {
                    stats.actionsByClients.overdue.labels.push(client.name)
                    stats.actionsByClients.overdue.dataset[0].data.push(actions.overdue)
                }

                clientRankingFound ?
                    stats.currentRiskRankings.dataset[0].data.push(maturityAssessmentFound.maturityRiskRanking) :
                    stats.currentRiskRankings.dataset[0].data.push(null)

                stats.totalAssessmentsByClient.dataset[0].data.push(totalAssessmentsOfClient)
            })

            const priorityKeyMap = {
                high: 'High', medium: 'Medium', low: 'Low', unassigned: 'Unassigned'
            }

            const statusKeyMap = { open: 'Open', inreview: 'In Review', overdue: 'Overdue', unassigned: 'Un Assigned' }

            Object.keys(actionsByStatus).forEach(statusKey => {
                stats.actionsByStatus.data.push(actionsByStatus[statusKey]);
                stats.actionsByStatus.labels.push(statusKeyMap[statusKey])
            })

            Object.keys(openActionsByPriority).forEach(priorityKey => {
                stats.openActionsByPriority.data.push(openActionsByPriority[priorityKey]);
                stats.openActionsByPriority.labels.push(priorityKeyMap[priorityKey])
            })

            Object.keys(inreviewActionsByPriority).forEach(priorityKey => {
                stats.inreviewActionsByPriority.data.push(inreviewActionsByPriority[priorityKey]);
                stats.inreviewActionsByPriority.labels.push(priorityKeyMap[priorityKey])
            })

            Object.keys(overdueActionsByPriority).forEach(priorityKey => {
                stats.overdueActionsByPriority.data.push(overdueActionsByPriority[priorityKey]);
                stats.overdueActionsByPriority.labels.push(priorityKeyMap[priorityKey])
            })

            _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(stats);
        }
        catch (_error) {
            LOGGER.logError(_error)
            MESSAGES.INTERNAL_SERVER_ERROR.details = _error
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
        }
    }
}