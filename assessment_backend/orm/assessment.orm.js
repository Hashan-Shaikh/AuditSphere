const MODELS = require('../models/index')
const LOGGER = require("../helpers/logger.service");

module.exports = {
    async findMany(_condition, _addSoftDeletedRecords = false, _exclude = [], includeAssociations = true) {
        try {
            // add/skip soft deleted records
            _condition.isDeleted = _addSoftDeletedRecords

            const query = {
                attributes: {
                    exclude: _exclude
                },
                where: _condition,
            }


            const includeQuery = [{
                model: MODELS.Fieldtype,
                as: 'assessmentFieldtype',
                attributes: {
                    exclude: ['createdAt', 'updatedAt']
                },
                where: { isDeleted: false },
                required: false,
            }, {
                model: MODELS.Section,
                as: 'assessmentSection',
                attributes: {
                    exclude: []
                },
                where: { isDeleted: false },
                required: false,
                include: [{
                    model: MODELS.Subsection,
                    as: 'sectionSubsection',
                    attributes: {
                        exclude: []
                    },
                    order: ['id', 'ASC'], // ORDER BY id
                    where: { isDeleted: false },
                    required: false,
                    include: [{
                        model: MODELS.Question,
                        as: 'subsectionQuestion',
                        attributes: {
                            exclude: []
                        },
                        where: { isDeleted: false },
                        required: false,
                        include: [{
                            model: MODELS.Answer,
                            as: 'questionAnswer',
                            attributes: {
                                exclude: []
                            },
                            where: { isDeleted: false },
                            required: false,
                            include: [{
                                model: MODELS.Fieldtype,
                                as: 'answerFieldtype',
                                attributes: {
                                    exclude: []
                                },
                                where: { isDeleted: false },
                                required: false,
                            }]
                        },
                        {
                            model: MODELS.Mediafile,
                            as: 'questionMediafile',
                            where: { isDeleted: false },
                            required: false,
                            attributes: {
                                exclude: ['createdAt', 'updatedAt', 'isDeleted']
                            }
                        }]
                    }]
                }]
            }, {
                model: MODELS.Actionregister,
                as: 'AssessmentActionRegister',
                attributes: {
                    exclude: []
                }
            }, {
                model: MODELS.Project,
                as: 'assessmentProject',
                attributes: {
                    exclude: []
                }
            }, {
                model: MODELS.ReportNarrative,
                where: { isDeleted: false },
                required: false,
                as: 'assessmentReportNarrative',
                attributes: {
                    exclude: []
                }
            }]

            if (includeAssociations) query.include = includeQuery

            return await MODELS.Assessment.findAll(query)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    // _limit: qty of items to fetch (_size)
    // _offset: qty to skip (_page * _size)
    async findManyPage(_condition, _addSoftDeletedRecords = false, _exclude = [], _limit, _offset, includeAssociations = true) {
        try {
            // add/skip soft deleted records
            _condition.isDeleted = _addSoftDeletedRecords


            const query = {
                attributes: {
                    exclude: _exclude
                },
                limit: _limit,
                offset: _offset,
                subQuery: false,
                where: _condition,
            }

            const includeQuery = [{
                model: MODELS.Fieldtype,
                as: 'assessmentFieldtype',
                attributes: {
                    exclude: ['createdAt', 'updatedAt']
                },
                where: { isDeleted: false },
                required: false,
            }, {
                model: MODELS.Section,
                as: 'assessmentSection',
                attributes: {
                    exclude: []
                },
                where: { isDeleted: false },
                required: false,
                include: [{
                    model: MODELS.Subsection,
                    as: 'sectionSubsection',
                    attributes: {
                        exclude: []
                    },
                    order: ['id', 'ASC'], // ORDER BY id
                    where: { isDeleted: false },
                    required: false,
                    include: [{
                        model: MODELS.Question,
                        as: 'subsectionQuestion',
                        attributes: {
                            exclude: []
                        },
                        where: { isDeleted: false },
                        required: false,
                        include: [{
                            model: MODELS.Answer,
                            as: 'questionAnswer',
                            attributes: {
                                exclude: []
                            },
                            where: { isDeleted: false },
                            required: false,
                            include: [{
                                model: MODELS.Fieldtype,
                                as: 'answerFieldtype',
                                attributes: {
                                    exclude: []
                                },
                                where: { isDeleted: false },
                                required: false,
                            }]
                        },
                        {
                            model: MODELS.Mediafile,
                            as: 'questionMediafile',
                            where: { isDeleted: false },
                            required: false,
                            attributes: {
                                exclude: ['createdAt', 'updatedAt', 'isDeleted']
                            }
                        }]
                    }]
                }]
            }, {
                model: MODELS.Actionregister,
                as: 'AssessmentActionRegister',
                attributes: {
                    exclude: []
                }
            }, {
                model: MODELS.Project,
                as: 'assessmentProject',
                attributes: {
                    exclude: []
                }
            },
            {
                model: MODELS.ReportNarrative,
                where: { isDeleted: false },
                required: false,
                as: 'assessmentReportNarrative',
                attributes: {
                    exclude: []
                }
            }];

            if (includeAssociations) query.include = includeQuery;

            return await MODELS.Assessment.findAndCountAll(query)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async findOne(_condition, _addSoftDeletedRecords = false, _exclude = [], includeAssociations = true) {
        try {
            // add/skip soft deleted records
            _condition.isDeleted = _addSoftDeletedRecords

            const query = {
                attributes: {
                    exclude: _exclude
                },
                where: _condition,
            }

            const includeQuery = [{
                model: MODELS.Fieldtype,
                as: 'assessmentFieldtype',
                attributes: {
                    exclude: ['createdAt', 'updatedAt']
                },
                where: { isDeleted: false },
                required: false, // Right Outer Join
            }, {
                model: MODELS.Section,
                as: 'assessmentSection',
                attributes: {
                    exclude: []
                },
                where: { isDeleted: false },
                required: false, // Right Outer Join
                include: [{
                    model: MODELS.Subsection,
                    as: 'sectionSubsection',
                    attributes: {
                        exclude: []
                    },
                    order: ['id', 'ASC'], // ORDER BY id
                    where: { isDeleted: false },
                    required: false, // Right Outer Join
                    include: [{
                        model: MODELS.Question,
                        as: 'subsectionQuestion',
                        attributes: {
                            exclude: []
                        },
                        where: { isDeleted: false },
                        required: false, // Right Outer Join
                        include: [{
                            model: MODELS.Answer,
                            as: 'questionAnswer',
                            attributes: {
                                exclude: []
                            },
                            where: { isDeleted: false },
                            required: false,
                            include: [{
                                model: MODELS.Fieldtype,
                                as: 'answerFieldtype',
                                attributes: {
                                    exclude: []
                                },
                                where: { isDeleted: false },
                                required: false,
                            }]
                        }, {
                            model: MODELS.Mediafile,
                            as: 'questionMediafile',
                            where: { isDeleted: false },
                            required: false,
                            attributes: {
                                exclude: ['createdAt', 'updatedAt', 'isDeleted']
                            }
                        }]
                    }]
                }],
            }, {
                model: MODELS.Actionregister,
                as: 'AssessmentActionRegister',
                attributes: {
                    exclude: []
                }
            }, {
                model: MODELS.Project,
                as: 'assessmentProject',
                attributes: {
                    exclude: []
                }
            },
            {
                model: MODELS.ReportNarrative,
                where: { isDeleted: false },
                required: false,
                as: 'assessmentReportNarrative',
                attributes: {
                    exclude: []
                }
            }]

            if (includeAssociations) query.include = includeQuery;

            return await MODELS.Assessment.findOne(query)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async getOneWithReportAttributes(assessmentId) {
        try {

            return await MODELS.Assessment.findOne({
                attributes: {
                    exclude: ['updatedAt', 'createdAd']
                },
                where: { id: assessmentId, isDeleted: false },
                include: [{
                    model: MODELS.Section,
                    as: 'assessmentSection',
                    attributes: {
                        exclude: ['updatedAt', 'createdAt', 'isDeleted']
                    },
                    where: { isDeleted: false },
                    required: false, // Right Outer Join
                    include: [{
                        model: MODELS.Question,
                        as: 'sectionQuestion',
                        attributes: {
                            exclude: ['updatedAt', 'createdAt', 'isDeleted']
                        },
                        where: { isDeleted: false },
                        required: false, // Right Outer Join
                        include: [{
                            model: MODELS.Answer,
                            as: 'questionAnswer',
                            attributes: {
                                exclude: ['updatedAt', 'createdAt', 'isDeleted'],
                            },
                            where: { isDeleted: false },
                            required: false,
                            include: [{
                                model: MODELS.Fieldtype,
                                as: 'answerFieldtype',
                                attributes: {
                                    exclude: ['updatedAt', 'createdAt', 'isDeleted'],
                                },
                                where: { isDeleted: false },
                                required: false,
                            }]
                        }, {
                            model: MODELS.Mediafile,
                            as: 'questionMediafile',
                            attributes: {
                                exclude: ['updatedAt', 'createdAt', 'isDeleted'],
                            },
                            where: { isDeleted: false },
                            required: false,
                        }]
                    }]
                }, {
                    model: MODELS.Actionregister,
                    as: 'AssessmentActionRegister',
                    where: { isDeleted: false },
                    required: false,
                    attributes: {
                        exclude: []
                    }
                },
                {
                    model: MODELS.ReportNarrative,
                    where: { isDeleted: false },
                    required: false,
                    as: 'assessmentReportNarrative',
                    attributes: {
                        exclude: []
                    }
                }]
            })

        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async getAll(_exclude = [], _limit = 0, _offset = 0, _condition = {}, includeAssociations = true) {
        try {
            // if no pagination
            if (_limit === 0 && _offset === 0) {
                return this.findMany(_condition, false, _exclude, includeAssociations)
            } else {
                return this.findManyPage(_condition, false, _exclude, _limit, _offset, includeAssociations)
            }
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async getOne(_condition, _exclude = [], includeAssociations = true) {
        try {
            return this.findOne(_condition, false, _exclude, includeAssociations, includeAssociations)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async create(_payload) {
        try {
            return await MODELS.Assessment.create(_payload)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async createBulk(_payload) {
        try {
            return await MODELS.Assessment.bulkCreate(_payload)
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
            await MODELS.Assessment.update(_payload, {
                where: _condition
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async deleteByCondition(_condition) {
        try {
            return await MODELS.Assessment.destroy({
                where: _condition
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async softDeleteByCondition(_condition) {
        try {
            await MODELS.Assessment.update({ isDeleted: true }, {
                where: _condition
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    }
}