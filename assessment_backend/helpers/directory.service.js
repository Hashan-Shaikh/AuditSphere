const fs = require('fs')
const logger = require('./logger.service');

module.exports = {
    getAllFilesInDirectory (_path) {
        try{
            const files = [];
            fs.readdirSync(_path).forEach(fileName => {
                files.push(fileName)
            });

            return files
        } catch (e) {
            // logger.logError(e)
            return []
        }
    }
}

