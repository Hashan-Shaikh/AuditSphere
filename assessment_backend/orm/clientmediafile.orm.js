const MODELS = require('../models/index')
const LOGGER = require("../helpers/logger.service");

module.exports = {

    async create(_payload) {
        try {
            return await MODELS.ClientMediaFile.create(_payload)
        } catch (_error) {
            LOGGER.logError(_error)
            return false
        }
    },

}