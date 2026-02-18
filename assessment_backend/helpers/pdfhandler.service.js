const path = require('path')
const fs = require('fs')
const pdfMake = require('pdfmake');


/**
 * Handler Method that Generates a PDF File to the given path and returns the generated file's path
 * @param {*} pdfTemplate 
 * @param {*} fileName 
 * @param {*} directoryPath 
 * @returns 
 */
const generateAndSavePdf = async (pdfTemplate, fileName = `${new Date().toISOString().replace('.', '_')}.pdf`, directoryPath) => {

    try {
        const { documentDefinition, fonts } = pdfTemplate;

        // Register Fonts
        const printer = new pdfMake(fonts);

        // Creates a PDF Buffer from the document Definition
        const pdfDoc = printer.createPdfKitDocument(documentDefinition);

        if (!fs.existsSync(directoryPath)) fs.mkdirSync(directoryPath);

        // Creates a path where file will be saved
        const filePath = path.join(directoryPath, fileName);

        // creates a filw write stream
        const writeStream = fs.createWriteStream(filePath);

        // initiates file write stream
        pdfDoc.pipe(writeStream);
        pdfDoc.end();

        // Promise to handle fie writing and erros while creation
        return new Promise((resolve, reject) => {
            writeStream.on('finish', () => {
                console.log('PDF created successfully.');
                resolve(filePath);
            });
            writeStream.on('error', (error) => {
                reject(error);
            });
        });
    }
    catch (error) {
        throw error;
    }
}



module.exports = {
    generateAndSavePdf
}