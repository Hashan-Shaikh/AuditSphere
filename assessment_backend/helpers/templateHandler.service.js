const fs = require('fs');
const { createOrrReportDefinition } = require('./../templates/orr.template')
const { createPumpChecklistDefinition } = require('./../templates/pumpchecklist.template')


/**
 * Helper Factory method to provide the type of data definition required
 * @param {*} templateType 
 * @returns 
 */
const getDocumentDefinition = async (templateType, data) => {
    switch (templateType) {
        case 'orr':
            return createOrrReportDefinition(data)
        case 'qhsse':
            return createOrrReportDefinition(data)
        case 'orr':
            return createOrrReportDefinition(data)
        case 'orr':
            return createOrrReportDefinition(data)
        case 'orr':
            return createOrrReportDefinition(data)
        case 'pump':
            return createPumpChecklistDefinition(data);
        default:
            return createOrrReportDefinition(data)
    }
}


/**
 * Process and generates the data definition for the Template to be used by PDF Handler
 * @param {*} templateType 
 * @returns 
 */
const getTemplatedDefinition = async (templateType, data) => {
    const templateData = await getDocumentDefinition(templateType, data)
    return templateData;
}


module.exports = {
    getTemplatedDefinition
}