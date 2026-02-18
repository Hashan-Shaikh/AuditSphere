const MODELS = require('../models/index')
const LOGGER = require("../helpers/logger.service");

module.exports = {
    async findMany(_condition, _addSoftDeletedRecords = false, _exclude = [], fullModel = false) {
        try {
            // add/skip soft deleted records
            _condition.isDeleted = _addSoftDeletedRecords

            let projectAssoc = fullModel ? [{
                model: MODELS.Project,
                as: 'actionRegisterProject',
                attributes: ['name'],
                where: { isDeleted: false },
                required: false,
                include: [{
                    model: MODELS.Assessment,
                    as: 'projectAssessment',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                    include: [{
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
                                }]
                            }]
                        }]
                    }, {
                        model: MODELS.Actionregister,
                        as: 'AssessmentActionRegister',
                        attributes: {
                            exclude: ['isDeleted']
                        },
                        where: { isDeleted: false },
                        required: false,
                    }, {
                        model: MODELS.Project,
                        as: 'assessmentProject',
                        attributes: {
                            exclude: []
                        },
                        where: { isDeleted: false },
                        required: false,
                    },]
                }]
            }] : []


            return await MODELS.Client.findAll({
                attributes: {
                    exclude: _exclude
                },
                where: _condition,

                include: [{
                    model: MODELS.Project,
                    as: 'clientProject',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Actionregister,
                    as: 'clientActionRegister',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                    include: projectAssoc,
                }, {
                    model: MODELS.Report,
                    as: 'clientReport',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                    include: [{
                        model: MODELS.Project,
                        as: 'reportProject',
                        attributes: ['name']
                    }]
                },]
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    // _limit: qty of items to fetch (_size)
    // _offset: qty to skip (_page * _size)
    async findManyPage(_condition, _addSoftDeletedRecords = false, _exclude = [], _limit, _offset, fullModel = false) {
        try {
            // add/skip soft deleted records
            _condition.isDeleted = _addSoftDeletedRecords

            let projectAssoc = fullModel ? [{
                model: MODELS.Project,
                as: 'actionRegisterProject',
                attributes: ['name'],
                where: { isDeleted: false },
                required: false,
                include: [{
                    model: MODELS.Assessment,
                    as: 'projectAssessment',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                    include: [{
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
                                }]
                            }]
                        }]
                    }, {
                        model: MODELS.Actionregister,
                        as: 'AssessmentActionRegister',
                        attributes: {
                            exclude: []
                        },
                        where: { isDeleted: false },
                        required: false,
                    }, {
                        model: MODELS.Project,
                        as: 'assessmentProject',
                        attributes: {
                            exclude: []
                        },
                        where: { isDeleted: false },
                        required: false,
                    },]
                }]
            }] : []

            return await MODELS.Client.findAndCountAll({
                attributes: {
                    exclude: _exclude
                },
                limit: _limit,
                offset: _offset,
                subQuery: false,
                where: _condition,

                include: [{
                    model: MODELS.Project,
                    as: 'clientProject',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Actionregister,
                    as: 'clientActionRegister',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                    include: [{
                        model: MODELS.Project,
                        as: 'actionRegisterProject',
                        attributes: ['name'],
                        where: { isDeleted: false },
                        required: false,
                        include: projectAssoc,
                    }]
                }, {
                    model: MODELS.Report,
                    as: 'clientReport',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                    include: [{
                        model: MODELS.Project,
                        as: 'reportProject',
                        attributes: ['name'],
                        where: { isDeleted: false },
                        required: false,
                    }]
                },]
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async findOne(_condition, _addSoftDeletedRecords = false, _exclude = [], fullModel = false) {
        try {
            // add/skip soft deleted records
            _condition.isDeleted = _addSoftDeletedRecords

            let projectAssoc = fullModel ? [{
                model: MODELS.Project,
                as: 'actionRegisterProject',
                attributes: ['name'],
                where: { isDeleted: false },
                required: false,
                include: [{
                    model: MODELS.Assessment,
                    as: 'projectAssessment',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                    include: [{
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
                                }]
                            }]
                        }]
                    }, {
                        model: MODELS.Actionregister,
                        as: 'AssessmentActionRegister',
                        attributes: {
                            exclude: []
                        },
                        where: { isDeleted: false },
                        required: false,
                    }, {
                        model: MODELS.Project,
                        as: 'assessmentProject',
                        attributes: {
                            exclude: []
                        },
                        where: { isDeleted: false },
                        required: false,
                    },]
                }]
            }] : []

            return await MODELS.Client.findOne({
                attributes: {
                    exclude: _exclude
                },
                where: _condition,
                include: [{
                    model: MODELS.Project,
                    as: 'clientProject',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                }, {
                    model: MODELS.Actionregister,
                    as: 'clientActionRegister',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                    include: [{
                        model: MODELS.Project,
                        as: 'actionRegisterProject',
                        attributes: ['name'],
                        where: { isDeleted: false },
                        required: false,
                        include: projectAssoc,
                    }]
                }, {
                    model: MODELS.Report,
                    as: 'clientReport',
                    attributes: {
                        exclude: []
                    },
                    where: { isDeleted: false },
                    required: false,
                    include: [{
                        model: MODELS.Project,
                        as: 'reportProject',
                        attributes: ['name']
                    }]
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

    async getOne(_condition, _exclude = [], fullModel = false) {
        try {
            return this.findOne(_condition, false, _exclude, fullModel)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async getAssessmentsForAllClients() {
        try {
            return await MODELS.Client.findAll({
                attributes: {
                    exclude: ['createdAt', 'updatedAt']
                },
                where: { isDeleted: false },
                required: false,
                include: [{
                    model: MODELS.Project,
                    as: 'clientProject',
                    attributes: {
                        exclude: ['createdAt', 'updatedAt']
                    },
                    where: { isDeleted: false },
                    required: false,
                    include: [{
                        model: MODELS.Assessment,
                        as: 'projectAssessment',
                        attributes: {
                            exclude: ['createdAt', 'updatedAt']
                        },
                        where: { isDeleted: false },
                        required: false,
                    }]
                }, {
                    model: MODELS.Actionregister,
                    as: 'clientActionRegister',
                    attributes: {
                        exclude: ['createdAt', 'updatedAt']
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

    async create(_payload) {
        try {
            return await MODELS.Client.create(_payload)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async createBulk(_payload) {
        try {
            return await MODELS.Client.bulkCreate(_payload)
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
            await MODELS.Client.update(_payload, {
                where: _condition
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async deleteByCondition(_condition) {
        try {
            return await MODELS.Client.destroy({
                where: _condition
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

    async softDeleteByCondition(_condition) {
        try {
            await MODELS.Client.update({ isDeleted: true }, {
                where: _condition
            })
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    }
}