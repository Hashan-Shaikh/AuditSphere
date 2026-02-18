const MODELS = require('../models/index')
const LOGGER = require("../helpers/logger.service");

module.exports = {
    async findMany(_condition, _addSoftDeletedRecords = false, _exclude = []) {
        try {
            // add/skip soft deleted records
            _condition.isDeleted = _addSoftDeletedRecords

            return await MODELS.Subsection.findAll({
                attributes: {
                    exclude: _exclude
                },
                where: _condition,

                include: [{
                    model: MODELS.Question,
                    as: 'subsectionQuestion',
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

            return await MODELS.Subsection.findAndCountAll({
                attributes: {
                    exclude: _exclude
                },
                limit: _limit,
                offset: _offset,
                subQuery: false,
                where: _condition,

                include: [{
                    model: MODELS.Question,
                    as: 'subsectionQuestion',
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

            return await MODELS.Subsection.findOne({
                attributes: {
                    exclude: _exclude
                },
                where: _condition,
                include: [{
                    model: MODELS.Question,
                    as: 'subsectionQuestion',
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

    /**
     * Bulk Creates Records and Updates the Existing ones, provided that id is provided for existing records
     * @param {*} _payload 
     * @returns 
     */
    async bulkCreateOrUpdateExisting(_payload) {
        try {

            // tracks new and old records
            const createdRecords = [];
            const updatedRecords = [];

            for (const payload of _payload) {
                const { id, ...rest } = payload;

                if (id !== undefined) {

                    // Update existing record if id is present
                    const record = await MODELS.Subsection.findOne({ where: { id, isDeleted: false } });

                    if (record) {
                        await record.update(rest);
                        updatedRecords.push({ id, ...rest }); // Pushes updated records
                    } else {
                        // Handle the case when id is invalid or not found in the database
                        console.log(`Record with id ${id} not found.`);
                    }
                } else {
                    // Create new record if id is not present
                    const createdRecord = await MODELS.Subsection.create(rest);
                    createdRecords.push(createdRecord); // Pushes newly created records
                }
            }

            return { createdRecords, updatedRecords };

        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async create(_payload) {
        try {
            return await MODELS.Subsection.create(_payload)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async createBulk(_payload) {
        try {
            return await MODELS.Subsection.bulkCreate(_payload)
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
            await MODELS.Subsection.update(_payload, {
                where: _condition
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async deleteByCondition(_condition) {
        try {
            return await MODELS.Subsection.destroy({
                where: _condition
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async softDeleteByCondition(_condition) {
        try {
            await MODELS.Subsection.update({ isDeleted: true }, {
                where: _condition
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    }
}