const MODELS = require('../models/index')
const LOGGER = require("../helpers/logger.service");

module.exports = {
    async findMany(_condition, _addSoftDeletedRecords = false, _exclude = []) {
        try {
            // add/skip soft deleted records
            _condition.isDeleted = _addSoftDeletedRecords

            return await MODELS.Assessmentstatuslog.findAll({
                attributes: {
                    exclude: _exclude
                },
                where: _condition,

                // include: [{
                //     model: MODELS.Section,
                //     as: 'fieldtypeSection',
                //     attributes: {
                //         exclude: []
                //     }
                // },]
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    //for distinct records
    async findManyDistinct(_condition, _addSoftDeletedRecords = false, _exclude = []) {
        try {
            // add/skip soft deleted records
            _condition.isDeleted = _addSoftDeletedRecords

            return await MODELS.Assessmentstatuslog.findAll({
                attributes: {
                    exclude: _exclude
                },
                where: _condition,
                distinct: true,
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

            return await MODELS.Assessmentstatuslog.findAndCountAll({
                attributes: {
                    exclude: _exclude
                },
                limit: _limit,
                offset: _offset,
                subQuery: false,
                where: _condition,

                // include: [{
                //     model: MODELS.Section,
                //     as: 'fieldtypeSection',
                //     attributes: {
                //         exclude: []
                //     }
                // },]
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

    async getAllDistinct(_exclude = [], _condition = {}) {
        try {

            return this.findManyDistinct(_condition, false, _exclude)

        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async create(_payload) {
        try {
            return await MODELS.Assessmentstatuslog.create(_payload)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },
}
