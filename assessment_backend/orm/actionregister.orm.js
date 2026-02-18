const MODELS = require('../models/index')
const LOGGER = require("../helpers/logger.service");

module.exports = {
    async findMany(_condition, _addSoftDeletedRecords = false, _exclude = []) {
        try {
            // add/skip soft deleted records
            _condition.isDeleted = _addSoftDeletedRecords

            return await MODELS.Actionregister.findAll({
                attributes: {
                    exclude: _exclude
                },
                where: _condition,

                include: [{
                    model: MODELS.Actionstatuslog,
                    as: 'actionStatuslog',
                    attributes: {
                        exclude: ['id', 'isDeleted']
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Client,
                    as: 'actionRegisterClient',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Project,
                    as: 'actionRegisterProject',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Assessment,
                    as: 'actionRegisterAssessment',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                },]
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

            return await MODELS.Actionregister.findAndCountAll({
                attributes: {
                    exclude: _exclude
                },
                limit: _limit,
                offset: _offset,
                subQuery: false,
                where: _condition,

                include: [{
                    model: MODELS.Client,
                    as: 'actionRegisterClient',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Project,
                    as: 'actionRegisterProject',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Assessment,
                    as: 'actionRegisterAssessment',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                },]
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

            return await MODELS.Actionregister.findOne({
                attributes: {
                    exclude: _exclude
                },
                where: _condition,
                include: [{
                    model: MODELS.Client,
                    as: 'actionRegisterClient',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Project,
                    as: 'actionRegisterProject',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Assessment,
                    as: 'actionRegisterAssessment',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                },]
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

    async create(_payload) {
        try {
            return await MODELS.Actionregister.create(_payload)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async createBulk(_payload) {
        try {
            return await MODELS.Actionregister.bulkCreate(_payload)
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
            await MODELS.Actionregister.update(_payload, {
                where: _condition
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async deleteByCondition(_condition) {
        try {
            return await MODELS.Actionregister.destroy({
                where: _condition
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async softDeleteByCondition(_condition) {
        try {
            await MODELS.Actionregister.update({ isDeleted: true }, {
                where: _condition
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    }
}