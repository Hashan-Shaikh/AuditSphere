const MODELS = require('../models/index')
const LOGGER = require("../helpers/logger.service");

module.exports = {
    async findMany(_condition, _addSoftDeletedRecords = false, _exclude = []) {
        try {
            // add/skip soft deleted records
            _condition.isDeleted = _addSoftDeletedRecords

            return await MODELS.Checklist.findAll({
                attributes: {
                    exclude: _exclude
                },
                where: _condition,

                include: [{
                    model: MODELS.Checklistquestion,
                    as: 'checklistQuestions',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Checklistrecommendation,
                    as: 'checklistRecommendations',
                    attributes: {
                        exclude: ['updatedAt', 'createdAt']
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Checklistobservation,
                    as: 'checklistObservations',
                    attributes: {
                        exclude: ['updatedAt', 'createdAt', 'systemFileName']
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Fieldtype,
                    as: 'checklistFieldtype',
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

            return await MODELS.Checklist.findAll({
                attributes: {
                    exclude: _exclude
                },
                limit: _limit,
                offset: _offset,
                where: _condition,

                include: [{
                    model: MODELS.Checklistquestion,
                    as: 'checklistQuestions',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Checklistrecommendation,
                    as: 'checklistRecommendations',
                    attributes: {
                        exclude: ['updatedAt', 'createdAt']
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Checklistobservation,
                    as: 'checklistObservations',
                    attributes: {
                        exclude: ['updatedAt', 'createdAt', 'systemFileName']
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Fieldtype,
                    as: 'checklistFieldtype',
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

    async findOne(_condition, _addSoftDeletedRecords = false, _exclude = [], raw = false) {
        try {
            // add/skip soft deleted records
            _condition.isDeleted = _addSoftDeletedRecords

            return await MODELS.Checklist.findOne({
                attributes: {
                    exclude: _exclude
                },
                where: _condition,
                raw,
                include: [{
                    model: MODELS.Checklistquestion,
                    as: 'checklistQuestions',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Checklistrecommendation,
                    as: 'checklistRecommendations',
                    attributes: {
                        exclude: ['updatedAt', 'createdAt']
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Checklistobservation,
                    as: 'checklistObservations',
                    attributes: {
                        exclude: ['updatedAt', 'createdAt', 'systemFileName']
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Fieldtype,
                    as: 'checklistFieldtype',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                },
                {
                    model: MODELS.Project,
                    as: 'checklistProject',
                    attributes: {
                        exclude: []
                    }
                }
                ]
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

    async getOne(_condition, _exclude = [], raw = false) {
        try {
            return this.findOne(_condition, false, _exclude, raw)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async create(_payload) {
        try {
            return await MODELS.Checklist.create(_payload)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async createBulk(_payload) {
        try {
            return await MODELS.Checklist.bulkCreate(_payload)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async updateById(_id, _payload, transaction = null) {
        try {
            await this.update({ id: _id }, _payload, transaction)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async update(_condition, _payload, transaction = null) {
        try {
            const options = {
                where: _condition
            }

            if (transaction) options.transaction = transaction

            await MODELS.Checklist.update(_payload, options)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async deleteByCondition(_condition) {
        try {
            return await MODELS.Checklist.destroy({
                where: _condition
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async softDeleteByCondition(_condition) {
        try {
            await MODELS.Checklist.update({ isDeleted: true }, {
                where: _condition
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    }
}