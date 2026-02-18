const path = require('path')
const cheerio = require('cheerio');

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

//priority map
// const getPriorityMap = (priority) => {
//     switch (priority) {
//         case '1':
//             return {
//                 label: 'Low',
//                 backgroundColor: 'rgb(128, 128, 128, 0.8)', color: 'white', borderColor: 'rgb(128, 128, 128, 1)'
//             }
//         case '2':
//             return {
//                 label: 'Medium',
//                 backgroundColor: 'rgba(255, 165, 0, 1)', color: 'white', borderColor: 'rgba(255, 165, 0, 1)'
//             }
//         case '3':
//             return {
//                 label: 'High',
//                 backgroundColor: 'rgba(255, 0, 0, 1)', color: 'white', borderColor: 'rgba(255, 0, 0, 1))'
//             }
//         default:
//             return {
//                 label: '-',
//                 backgroundColor: 'rgba(255, 255, 255, 1)', color: 'white', borderColor: 'rgba(255, 255, 255, 1))'
//             }
//     }
// }

/** Populates Document with Action Log table */
const getActionLogTable = (actionLogs = []) => {

    const getActionPriorityMap = (priority) => {
        switch (priority) {
            case '1':
                return { text: 'Low', color: 'white', fillColor: 'green' }
            case '2':
                return { text: 'Medium', color: 'black', fillColor: 'yellow' }
            case '3':
                return { text: 'High', color: 'white', fillColor: 'red' }
            default:
                return { text: '-', color: 'black', fillColor: 'white' }
        }
    }

    const styles = { bold: true, fillColor: 'grey', color: 'white' }
    //for pushing action logs table to orr template
    const actionLogTable = [
        [{ text: 'Source', ...styles }, { text: 'Action', ...styles }, { text: 'Priority', ...styles }]
    ];

    if (actionLogs) {
        actionLogs.forEach((log) => {
            const row = [{ text: log.source || '-' }, { text: log.action || '-' }, getActionPriorityMap(log.priority)];
            actionLogTable.push(row);
        });
    }
    return {
        body: actionLogTable
    }
}

/** Populates Document with Observations Table */
const getObservationsTable = (observations = []) => {
    //for pushing observations table to orr template
    const styles = { bold: true, fillColor: 'grey', color: 'white' }

    const observationsTable = [
        [{ text: 'Question', ...styles, }, { text: 'Observation', ...styles }]
    ];

    if (observations) {
        observations.forEach((record) => {
            const row = [{ text: record.question || '-' }, { text: record.observation || '-' }];
            observationsTable.push(row);
        });
    }
    return { body: observationsTable };
}

/** Creates all Narratives text and embedds into the report */
const getNarratives = (data = [],) => {

    const narrativesDefinition = []

    const methodologyText = `The methodology for the maturity assessment adopts a \'process approach\' which is mandated by ISO 9001:2015 and is one of the most important concepts relating to quality management systems and a priority ranking for recommendations. The Process Approach is about reviewing your organization\'s processes and their interactions, which together comprise the operational management system and philosophy.
    The process approach is one of the core QHSE management principles, which is defined as a \'consistent and predictable results are achieved more effectively and efficiently when activities are understood and managed as interrelated processes that function as a coherent system\'.
    The process review provides assurance that the processes have been implemented as planned and provides information on the ability of the process to produce a quality output. Done properly, a process review is much more than verification that processes are being followed. 
    A process is a set of interrelated activities that transform inputs, such as materials, customer requirements and labour, via a series of activities into outputs, such as a finished product or service. Various stages of the process must meet various applicable clauses of the standards, as well as the defined objectives of the business. 
    The engagement determined whether the outputs are complete and that process measurements demonstrate whether all of the outputs are consistently fit for purpose and are efficiently managed.
    The review considered the following topics:`

    console.log(data.narratives);
    data.narratives.forEach((narrative, narrativeIndex) => {

        if (narrativeIndex == 2) { // Methodologies placed at index 2
            narrativesDefinition.push({
                text: 'Methodology',
                fontSize: 14,
                bold: true,
                margin: [0, 10, 0, 5],
            })
            narrativesDefinition.push({
                text: methodologyText,
                fontSize: 12,
                margin: [0, 0, 0, 10],
            })
            narrativesDefinition.push({
                image: data.images.methodologyCover.path,
                fit: [500, 600],
                alignment: 'center', // Center align the image
                margin: [0, 10, 0, 10],
            })
        } else {

            // extracts all htlm elements
            const $ = cheerio.load(narrative.text);

            narrativesDefinition.push({
                text: narrative.name || '',
                fontSize: 14,
                bold: true,
                margin: [0, 10, 0, 5],
            })

            // Extracts text from HTML by iterating over each elements and applying custom styles
            $('h1, h2, p, ul > li, ol > li').each((index, element) => {
                const tagName = element.tagName.toLowerCase();
                const text = $(element).text();

                let pdfElement;

                switch (tagName) {
                    case 'h1':
                        pdfElement = { text, fontSize: 12, bold: true, margin: [0, 10, 0, 5] };
                        break;
                    case 'h2':
                        pdfElement = { text, fontSize: 13, margin: [0, 5, 0, 5] };
                        break;
                    case 'p':
                        pdfElement = { text, fontSize: 12, margin: [0, 4, 0, 5] };
                        break;
                    case 'li':
                        pdfElement = { text: `• ${text}`, fontSize: 12, margin: [0, 4, 0, 5] };
                        break;
                    default:
                        pdfElement = { text, fontSize: 12, margin: [0, 5, 0, 5] };
                        // Handle other tags if needed
                        break;
                }

                if (pdfElement) {
                    narrativesDefinition.push(pdfElement);
                }
            });
        }
    })

    return narrativesDefinition;
}

/** Populates document with picture logs */
const getPictureLogs = (pictureLogs = []) => {
    const photoLogsData = [];
    pictureLogs.forEach(photoLog => {
        photoLogsData.push({
            image: photoLog.path,
            width: 350,
            alignment: 'center',
            margin: [0, 5, 0, 5],
        })

        photoLogsData.push({
            text: photoLog.caption,
            fontSize: 11,
            alignment: 'center',
            margin: [0, 5, 0, 10],
        })
    })
    return photoLogsData;
}

// Populates document table with document references
const getDocumentTable = (docReferences = []) => {

    const styles = { bold: true, fillColor: 'grey', color: 'white' }

    const documentTable = [
        [{ text: 'File Name', ...styles, }, { text: 'Caption', ...styles }]
    ];

    if (docReferences) {
        docReferences.forEach((reference) => {
            const row = [{ text: reference.fileName || '-' }, { text: reference.caption || '-' }];
            documentTable.push(row);
        });
    }
    return { body: documentTable };
}

const getMaturityGraphs = (maturityGraphs = []) => {
    const maturityGraphData = [];
    maturityGraphs.forEach(maturityGraph => {

        maturityGraphData.push({
            text: maturityGraph.title,
            fontSize: 13,
            bold: true,
            alignment: 'center',
            style: 'sectionHeader', // Apply the 'sectionHeader' style
            margin: [0, 5, 0, 5],
        })

        maturityGraphData.push({
            image: maturityGraph.path,
            width: 450,
            alignment: 'center',
            margin: [0, 5, 0, 5],
        })
    })
    return maturityGraphData;
}


const getDefinition = (data) => {
    /**
 * Data Definition for the document
 */
    const documentDefinition = {
        content: [
            {
                image: data.images.coverImage.path,
                // fit: [500, 600]
                width: 552, // Set the desired maximum width
                height: 700,
                //alignment: 'center', // Center align the image
            },
            {
                text: data?.title,
                fontSize: 22,
                // bold: true,
                //alignment: 'right',
                margin: [0, 0, 0, 0],
                pageBreak: 'after',
            },
            ...getNarratives(data), // Creates Narratives  Data
            ...getMaturityGraphs(data.images.maturityGraphs), // Creates Maturity Graphs Screenshots Data
            {
                text: 'Action Logs',
                fontSize: 14,
                bold: true,
                pageBreak: 'before', // Add this to move to the next page before this content
            },
            {
                table: {
                    ...getActionLogTable(data.actionLogs),
                    style: 'table', // Apply the 'table' style to the table
                    headerRows: 1,
                    widths: ['20%', '70%', '10%'],
                },
                layout: 'fullwidth', // This makes the table span the maximum width of the page,
                alignment: 'center',
                margin: [0, 10, 0, 15],
            },
            {
                text: 'Observations',
                fontSize: 14,
                bold: true,
                style: 'sectionHeader', // Apply the 'sectionHeader' style
                pageBreak: 'before',
            },
            {
                table: {
                    ...getObservationsTable(data.observations), // Creates dynamic Observations table from passed Observations
                    headerRows: 1,
                    widths: ['70%', '30%'],
                },
                layout: 'fullwidth', // This makes the table span the maximum width of the page
                alignment: 'center',
                margin: [0, 10, 0, 10],
            },
            {
                text: 'Photo Log',
                fontSize: 14,
                bold: true,
                style: 'sectionHeader', // Apply the 'sectionHeader' style
                // pageBreak: 'before',
            },
            ...getPictureLogs(data.images.photoLogImages),
            {
                text: 'Document References',
                fontSize: 14,
                bold: true,
                style: 'sectionHeader', // Apply the 'sectionHeader' style
                // pageBreak: 'before',
            },
            {
                table: {
                    ...getDocumentTable(data.images.documentReferences),
                    headerRows: 1,
                    widths: ['70%', '30%'],
                },
                layout: 'fullwidth', // This makes the table span the maximum width of the page
                alignment: 'center',
                margin: [0, 10, 0, 10],
            },
        ],
        pageMargins: [40, 30, 40, 30], // Adjust the margins as needed
        defaultStyle: {
            fontSize: 12,
            // Other default styles
        },
        page: {
            header: 'Header Text', // Add your header text here
            footer: {
                text: 'Footer Text', // Add your footer text here
                alignment: 'center', // Adjust alignment as needed
            },
        },
        styles: {
            tableHeader: {
                bold: true,
                fillColor: 'black', // Background color for header (black)
                color: 'white',    // Font color (text color) for header (white)
            },
            tableCell: {
                padding: 5, // Adjust the padding as needed
            },
        },
    }

    return { documentDefinition, fonts }
}

module.exports = {

    /**
     * Handles the document definition data processing and handling of different components in the template
     * @returns
     */
    createOrrReportDefinition(data = {}) {
        return getDefinition(data)
    }
}