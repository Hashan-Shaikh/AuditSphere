const MODELS = require('../models/index')
const LOGGER = require("../helpers/logger.service");

module.exports = {
    async findMany(_condition, _addSoftDeletedRecords = false, _exclude = []) {
        try {
            // add/skip soft deleted records
            _condition.isDeleted = _addSoftDeletedRecords

            return await MODELS.Project.findAll({
                attributes: {
                    exclude: _exclude
                },
                where: _condition,

                include: [{
                    model: MODELS.Assessment,
                    as: 'projectAssessment',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                    include: [{
                        model: MODELS.Section,
                        as: 'assessmentSection',
                        attributes: {
                            exclude: []
                        },
                        where: { isDeleted: false },
                        required: false,
                    }]
                }, {
                    model: MODELS.Checklist,
                    as: 'projectChecklists',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Actionregister,
                    as: 'projectActionRegister',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Client,
                    as: 'projectClient',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Report,
                    as: 'projectReport',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }]
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    // _limit: qty of items to fetch (_size)
    // _offset: qty to skip (_page * _size)
    async findManyPage(_condition, _addSoftDeletedRecords = false, _exclude = [], _limit, _offset) {
        try {
            // add/skip soft deleted records
            _condition.isDeleted = _addSoftDeletedRecords

            return await MODELS.Project.findAndCountAll({
                attributes: {
                    exclude: _exclude
                },
                limit: _limit,
                offset: _offset,
                subQuery: false,
                where: _condition,

                include: [{
                    model: MODELS.Assessment,
                    as: 'projectAssessment',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                    include: [{
                        model: MODELS.Section,
                        as: 'assessmentSection',
                        attributes: {
                            exclude: []
                        },
                        where: { isDeleted: false },
                        required: false,
                    }]
                }, {
                    model: MODELS.Checklist,
                    as: 'projectChecklists',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Actionregister,
                    as: 'projectActionRegister',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Client,
                    as: 'projectClient',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Report,
                    as: 'projectReport',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }]
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async findOne(_condition, _addSoftDeletedRecords = false, _exclude = []) {
        try {
            // add/skip soft deleted records
            _condition.isDeleted = _addSoftDeletedRecords

            return await MODELS.Project.findOne({
                attributes: {
                    exclude: _exclude
                },
                where: _condition,
                include: [{
                    model: MODELS.Assessment,
                    as: 'projectAssessment',
                    attributes: {
                        exclude: ['createdAt', 'updatedAt', 'isDeleted']
                    },
                    where: { isDeleted: false },
                    required: false,
                    include: [{
                        model: MODELS.Section,
                        as: 'assessmentSection',
                        attributes: {
                            exclude: []
                        },
                        where: { isDeleted: false },
                        required: false,
                    }]
                }, {
                    model: MODELS.Checklist,
                    as: 'projectChecklists',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Actionregister,
                    as: 'projectActionRegister',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Client,
                    as: 'projectClient',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Report,
                    as: 'projectReport',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }]
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async getAll(_exclude = [], _limit = 0, _offset = 0, _condition = {}) {
        try {
            // if no pagination
            if (_limit === 0 && _offset === 0) {
                return this.findMany(_condition, false, _exclude)
            } else {
                return this.findManyPage(_condition, false, _exclude, _limit, _offset)
            }
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async getOne(_condition, _exclude = []) {
        try {
            return this.findOne(_condition, false, _exclude)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async getAllAssessments(_condition, _exclude = []) {
        try {
            return await MODELS.Project.findAll({
                attributes: {
                    exclude: _exclude
                },
                where: { isDeleted: false },
                required: false,
                include: [{
                    model: MODELS.Assessment,
                    as: 'projectAssessment',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false, isMasterTemplate: 0 },
                    required: false,
                }]
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async getAllAssessmentsForAProject(_condition, _exclude = []) {
        try {
            return await MODELS.Project.findAll({
                attributes: {
                    exclude: _exclude
                },
                where: _condition,
                required: false,
                include: [{
                    model: MODELS.Assessment,
                    as: 'projectAssessment',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false, isMasterTemplate: 0 },
                    required: false,
                }]
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async create(_payload) {
        try {
            return await MODELS.Project.create(_payload)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async createBulk(_payload) {
        try {
            return await MODELS.Project.bulkCreate(_payload)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async updateById(_id, _payload) {
        try {
            await this.update({ id: _id }, _payload)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async update(_condition, _payload) {
        try {
            await MODELS.Project.update(_payload, {
                where: _condition
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async deleteByCondition(_condition) {
        try {
            return await MODELS.Project.destroy({
                where: _condition
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async softDeleteByCondition(_condition) {
        try {
            await MODELS.Project.update({ isDeleted: true }, {
                where: _condition
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    }
}