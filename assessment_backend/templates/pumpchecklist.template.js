const path = require('path')
const cheerio = require('cheerio');

const options = { year: 'numeric', month: 'long', day: 'numeric' };
const cellStyles = { margin: [2, 2, 2, 2], fontSize: 10 }
const headerCellStyles = { bold: true, borderColor: 'white', fillColor: 'black', color: 'white', alignment: 'center', margin: [2, 2, 2, 2], fontSize: 11 }

/**
    * Fonts definition to be used in document
    */
const fonts = {
    Roboto: {
        normal: path.join(__dirname, '..', 'fonts', 'Roboto', 'Roboto-Regular.ttf'),
        bold: path.join(__dirname, '..', 'fonts', 'Roboto', 'Roboto-Bold.ttf'),
        italics: path.join(__dirname, '..', 'fonts', 'Roboto', 'Roboto-Italic.ttf'),
        bolditalics: path.join(__dirname, '..', 'fonts', 'Roboto', 'Roboto-BoldItalic.ttf'),
    },
}

const getQuestionsContent = (questions = []) => {
    const questionsData = [];

    //status Map
    const getStatusMap = (value) => {
        switch (value) {
            case 'complete':
                return 'Complete';
            case 'notComplete':
                return 'Not Complete';
            case 'notOperational':
                return 'Not Operational';
            default:
                return '-';
        }
    }

    questions.forEach((question, questionIndex) => {
        questionsData.push([
            { text: questionIndex + 1, alignment: 'center', ...cellStyles },
            { text: question.title || '', alignment: 'center', ...cellStyles },
            { text: ' ', alignment: 'center', ...cellStyles, fillColor: question.oneMonthPmFrequency ? 'grey' : 'white' },
            { text: ' ', alignment: 'center', ...cellStyles, fillColor: question.threeMonthPmFrequency ? 'grey' : 'white' },
            { text: ' ', alignment: 'center', ...cellStyles, fillColor: question.sixMonthPmFrequency ? 'grey' : 'white' },
            { text: ' ', alignment: 'center', ...cellStyles, fillColor: question.twelveMonthPmFrequency ? 'grey' : 'white' },
            { text: getStatusMap(question.status), alignment: 'center', ...cellStyles },
        ])
    })
    return questionsData;
}

const getRecommendations = (recommendations = []) => {
    const recommendationsContent = [];
    recommendations.forEach((recommendation, recommendationIndex) => {
        recommendationsContent.push([{ text: `${recommendationIndex + 1}. ${recommendation.recommendation}`, ...cellStyles }])
    })

    return recommendationsContent;
}

const getObservations = (observations = []) => {
    const content = [];
    observations.forEach((obs, obsIndex) => {
        content.push([{ text: `${obsIndex + 1}. ${obs.observation}`, ...cellStyles }])
    })

    return content;
}


const getDefinition = (data) => {
    /**
 * Data Definition for the document
 */

    const documentDefinition = {
        content: [
            {
                text: `${String(data.checklist.title).toUpperCase()}`,
                fontSize: 14,
                bold: true,
                alignment: 'left',
                margin: [0, 10, 0, 0]
            },
            {
                table: {
                    layout: 'noBorders', // Remove table borders
                    widths: ['*', '*', '*'], // Set initial column widths for the first row
                    body: [
                        [{ text: `Work Order # ${data.checklist.workOrderNo}`, ...cellStyles },
                        { text: `Equipment Model # ${data.checklist.equipmentModel}`, ...cellStyles },
                        { text: `Equipment Serial # ${data.checklist.equipmentSerialNo}`, ...cellStyles }],
                        [
                            { text: `PTW # ${data.checklist.ptwNo}`, ...cellStyles },
                            { text: `Unit Tag No. # ${data.checklist.unitTagNo}`, ...cellStyles },
                            { text: `Date: ${data.checklist.recordDate || new Date().toLocaleDateString('en-US', options)}`, ...cellStyles },
                        ],
                        [{ text: `Area / Location: # ${data.checklist.area}`, colSpan: 3, ...cellStyles }],
                        [{ text: `PTW # ${data.checklist.ptwNo}`, colSpan: 3, ...cellStyles }],
                        [{ text: `PM Frequency (1M / 3M / 6M / 12M): ${data.checklist.pmFrequency}`, colSpan: 3, ...cellStyles }],
                        [{
                            text: `Instructions:

                        1. Provide status of all line items OK / Cleaned / Checked.  
                        2. In case of additional Observations or Recommendations attach additional sheets indicating the continuation sheet number.`, colSpan: 3
                            , ...cellStyles
                        }],
                        [{
                            text: `Motor Amps: 
                            L1: ${data.checklist.motorAmpsL1} L2: ${data.checklist.motorAmpsL2} L3: ${data.checklist.motorAmpsL3}
                            Volts:
                            L1/L2: ${data.checklist.voltsL1L2} L1/L3: ${data.checklist.voltsL1L3} L2/L3: ${data.checklist.voltsL2L3}
                            Megger (Anually):
                            T1-G: ${data.checklist.meggerT1g} T2-G: ${data.checklist.meggerT2g} T3-G: ${data.checklist.meggerT3g} T1-T2: ${data.checklist.meggerT1T2} T2-T3: ${data.checklist.meggerT2T3} T3-T1: ${data.checklist.meggerT3T1}`, colSpan: 3, ...cellStyles
                        }]

                    ],
                    // layout: 'fullwidth', // This makes the table span the maximum width of the page,
                    alignment: 'center',
                },
                margin: [0, 10, 0, 10],
            },
            {
                table: {
                    // layout: 'noBorders', // Remove table borders
                    widths: ['8%', '44%', '7%', '7%', '7%', '7%', '20%'],
                    // widths: ['*', '*', '*', '*', '*', '*', '*'],
                    body: [
                        [{ text: 'Sr. No.', ...headerCellStyles },
                        { text: 'Activities', ...headerCellStyles },
                        { text: '1M PM Freq.', ...headerCellStyles, fontSize: 9 },
                        { text: '3M PM Freq.', ...headerCellStyles },
                        { text: '6M PM Freq.', ...headerCellStyles },
                        { text: '12M PM Freq.', ...headerCellStyles },
                        { text: 'Status', ...headerCellStyles },
                        ],
                        ...getQuestionsContent(data.questions),
                    ],
                    layout: 'fullwidth', // This makes the table span the maximum width of the page,
                    alignment: 'center',
                },
                margin: [0, 0, 0, 10],
            },
            {
                table: {
                    layout: 'noBorders', // Remove table borders
                    widths: ['*'], // Set initial column widths for the first row
                    body: [
                        [{
                            text: `Remarks / Observations`
                            , ...headerCellStyles
                        }],
                        ...getObservations(data.observations),
                    ],
                    // layout: 'fullwidth', // This makes the table span the maximum width of the page,
                    alignment: 'center',
                },
                margin: [0, 10, 0, 10],
            },
            {
                table: {
                    layout: 'noBorders',
                    widths: ['*', '*', '*'],
                    minCellHeight: 40, // Adjust the height as needed
                    body: [
                        [{ text: 'Miantenance Operator ', bold: true, colspan: 1, alignment: 'center', ...cellStyles },
                        { text: 'Signature', bold: true, colspan: 1, alignment: 'center', ...cellStyles },
                        { text: 'Date ', bold: true, colspan: 1, alignment: 'center', ...cellStyles },],
                        [{ text: ' ', ...cellStyles }, { text: ' ', ...cellStyles }, { text: ' ', ...cellStyles }],
                    ],
                    alignment: 'center',
                },
                margin: [0, 0, 0, 10],
            },
            {
                table: {
                    layout: 'noBorders', // Remove table borders
                    widths: ['*'], // Set initial column widths for the first row
                    body: [
                        [{
                            text: `Recommendations`
                            , ...headerCellStyles
                        }],
                        ...getRecommendations(data.recommendations),
                    ],
                    alignment: 'center',
                },
                margin: [0, 0, 0, 10],
            },
            {
                table: {
                    // layout: 'noBorders', // Remove table borders
                    widths: ['*', '*', '*'],
                    // Set a minimum height for all cells
                    // minCellHeight: 40, // Adjust the height as needed
                    body: [

                        [{ text: 'Miantenance Operator', bold: true, colspan: 1, alignment: 'center', ...cellStyles },
                        { text: 'Signature ', bold: true, colspan: 1, alignment: 'center', ...cellStyles },
                        { text: 'Date', bold: true, colspan: 1, alignment: 'center', ...cellStyles },],
                        [{ text: ' ', ...cellStyles }, { text: ' ', ...cellStyles }, { text: ' ', ...cellStyles }],
                    ],
                    // layout: 'fullwidth', // This makes the table span the maximum width of the page,
                    alignment: 'center',
                },
                margin: [0, 0, 0, 10],
            },
        ],
    }

    return { documentDefinition, fonts }
}

module.exports = {

    /**
     * Handles the document definition data processing and handling of different components in the template
     * @returns
     */
    createPumpChecklistDefinition(data = {}) {
        return getDefinition(data)
    }
}