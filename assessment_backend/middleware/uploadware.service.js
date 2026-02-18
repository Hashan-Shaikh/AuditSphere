const MESSAGES = require('../helpers/messages.service')
const PASSPORT = require('passport')
const LOGGER = require('../helpers/logger.service')
const multer = require('multer')
const fs = require('fs')
const path = require('path')


function createDirIfNotExist(root, _path) {
    const path = root + '/' + _path
    if (!fs.existsSync(path)) {
        fs.mkdir(path, { recursive: true }, (err) => {
            if (err) throw err
        })
    }
    return path
}

function storeFile(_req, _res, _next, directory, multipleFiles = false,
    fileMimeTypeAllowed = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg',
        'image/png',
    ]) {

    const storage = multer.diskStorage({
        destination: (_req, file, cb) => {
            cb(null, directory)
        },
        filename: (_req, file, cb) => {
            cb(null, Date.now() + path.extname(file.originalname))
        }
    })

    const upload = multer({
        storage: storage,
        limits: { fileSize: 80 * 1024 * 1024 }, // 80 mb
        fileFilter: (_req, file, cb) => {
            // cb(null, true)  // allow all files. Uncomment the lines below to specify mime type
            if (fileMimeTypeAllowed.includes(file.mimetype)) {
                cb(null, true)
            } else {
                cb(null, false)
                return cb(new Error(MESSAGES.INVALID_FILE_TYPE.message))
            }
        }
    })

    if (multipleFiles) {
        const uploader = upload.array('files', 5) // 'files' is the field name for the array of files (5 is the maximum number of files allowed)

        uploader(_req, _res, (err) => {
            if (err) {
                LOGGER.logError(err);
                return res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send({ error: err.message });
            }

            // Check if files were attached
            if (!_req.files || _req.files.length === 0) {
                return _res.status(MESSAGES.BAD_REQUEST.code).send(MESSAGES.BAD_REQUEST);
            }

            // All files were successfully uploaded
            _next();
        });

    } else {
        const uploader = upload.single('file')

        uploader(_req, _res, (_err) => {

            // if file attached
            if (_req.file) {
                if (_err) {
                    LOGGER.logError(_err);
                    // throw new Error(_err.message)
                    _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send({ error: _err.message })
                } else {
                    _next();
                }
            } else {
                // throw new Error('Bad File Error')
                _res.status(MESSAGES.BAD_REQUEST.code).send(MESSAGES.BAD_REQUEST)
            }
        })
    }
}


// Middleware to upload account files
module.exports = {


    async uploadScreenshots(_req, _res, _next) {

        // file mime type allowed
        const fileMimeTypeAllowed = [
            'image/jpeg',
            'image/png',
        ];

        // main folder
        const root = 'public'

        // create folder for org if not exists
        const DIR_FULL = createDirIfNotExist(root,'temp')

        const fileStored = await storeFile(_req, _res, _next, DIR_FULL, true, fileMimeTypeAllowed);
    },

    async uploadChecklistEvidences(_req, _res, _next) {

        // main folder
        const root = 'public'

        // create folder for org if not exists
        const DIR_FULL = createDirIfNotExist(root,'checklistevidences')

        const fileStored = await storeFile(_req, _res, _next, DIR_FULL);
    },

    async uploadMediaFile(_req, _res, _next) {

        // subdir to store media
        const dirName = 'mediafile'

        // file mime type allowed
        const fileMimeTypeAllowed = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'image/jpeg',
            'image/png',
        ];

        // const FILE_FORMAT = 'xlsx'
        const ID = _req.params.assessmentId

        // main folder
        const root = 'public'

        // create folder for org if not exists
        const DIR = createDirIfNotExist(root, dirName)
        const DIR_FULL = createDirIfNotExist(root, dirName + '/' + ID)


        const storage = multer.diskStorage({
            destination: (_req, file, cb) => {
                cb(null, DIR_FULL)
            },
            filename: (_req, file, cb) => {
                // _req.body.fileLocalPath = DIR_FULL.split('public/')[1] + '/' + file.originalname    // splitting DIR_FULL bec we dont need the public/ in path that will be sent to the client
                cb(null, Date.now() + path.extname(file.originalname))
            }
        })

        const upload = multer({
            storage: storage,
            limits: { fileSize: 80 * 1024 * 1024 }, // 80 mb
            fileFilter: (_req, file, cb) => {
                // cb(null, true)  // allow all files. Uncomment the lines below to specify mime type
                if (fileMimeTypeAllowed.includes(file.mimetype)) {
                    cb(null, true)
                } else {
                    cb(null, false)
                    return cb(new Error(MESSAGES.INVALID_FILE_TYPE.message))
                }
            }
        })

        const uploader = upload.single('file')

        uploader(_req, _res, (_err) => {

            // if file attached
            if (_req.file) {
                if (_err) {
                    LOGGER.logError(_err);
                    _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send({ error: _err.message })
                } else {
                    _next();
                    // _res.status(MESSAGES.SUCCESSFUL.code).send(MESSAGES.SUCCESSFUL)
                }
            } else {
                _res.status(MESSAGES.BAD_REQUEST.code).send(MESSAGES.BAD_REQUEST)
            }
        })
    },


    async uploadReportFile(_req, _res, _next) {

        // subdir to store media
        const dirName = 'report'

        // file mime type allowed
        const fileMimeTypeAllowed = [
            'application/pdf',
        ];

        // const FILE_FORMAT = 'xlsx'
        // const ID = `${_req.body.clientId}/${_req.body.projectId}`

        // main folder
        const root = 'public'

        // create folder for org if not exists
        const DIR = createDirIfNotExist(root, dirName)
        // const DIR_FULL = createDirIfNotExist(root, dirName + '/' + ID)


        const storage = multer.diskStorage({
            destination: (_req, file, cb) => {
                cb(null, DIR)
            },
            filename: (_req, file, cb) => {
                // _req.body.fileLocalPath = DIR_FULL.split('public/')[1] + '/' + file.originalname    // splitting DIR_FULL bec we dont need the public/ in path that will be sent to the client
                cb(null, Date.now() + path.extname(file.originalname))
            }
        })

        const upload = multer({
            storage: storage,
            limits: { fileSize: 80 * 1024 * 1024 }, // 80 mb
            fileFilter: (_req, file, cb) => {
                // cb(null, true)  // allow all files. Uncomment the lines below to specify mime type
                if (fileMimeTypeAllowed.includes(file.mimetype)) {
                    cb(null, true)
                } else {
                    cb(null, false)
                    return cb(new Error(MESSAGES.INVALID_FILE_TYPE.message))
                }
            }
        })

        const uploader = upload.single('file')

        uploader(_req, _res, (_err) => {

            // if file attached
            if (_req.file) {
                if (_err) {
                    LOGGER.logError(_err);
                    _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send({ error: _err.message })
                } else {
                    //just to ensure that file uploaded successfully
                    //_req.body.uploadSuccess = true
                    _next();
                    // _res.status(MESSAGES.SUCCESSFUL.code).send(MESSAGES.SUCCESSFUL)
                }
            } else {
                _res.status(MESSAGES.BAD_REQUEST.code).send(MESSAGES.BAD_REQUEST)
            }
        })
    },


    async uploadEvidenceFile(_req, _res, _next) {


        // subdir to store media
        const dirName = 'evidencefile'

        // file mime type allowed
        const fileMimeTypeAllowed = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'image/jpeg',
            'image/png',
        ];

        // const FILE_FORMAT = 'xlsx'
        //const ID = _req.params.assessmentId

        // main folder
        const root = 'public'

        // create folder for org if not exists
        const DIR = createDirIfNotExist(root, dirName)
        //const DIR_FULL = createDirIfNotExist(root, dirName + '/' + ID)


        const storage = multer.diskStorage({
            destination: (_req, file, cb) => {
                cb(null, DIR)
            },
            filename: (_req, file, cb) => {
                // _req.body.fileLocalPath = DIR_FULL.split('public/')[1] + '/' + file.originalname    // splitting DIR_FULL bec we dont need the public/ in path that will be sent to the client
                cb(null, Date.now() + path.extname(file.originalname))
            }
        })

        const upload = multer({
            storage: storage,
            limits: { fileSize: 80 * 1024 * 1024 }, // 80 mb
            fileFilter: (_req, file, cb) => {
                // cb(null, true)  // allow all files. Uncomment the lines below to specify mime type
                if (fileMimeTypeAllowed.includes(file.mimetype)) {
                    cb(null, true)
                } else {
                    cb(null, false)
                    return cb(new Error(MESSAGES.INVALID_FILE_TYPE.message))
                }
            }
        })

        const uploader = upload.array('files')

        uploader(_req, _res, (_err) => {


            // if file attached
            if (_req.files) {
                if (_err) {
                    LOGGER.logError(_err);
                    _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send({ error: _err.message })
                } else {
                    _next();
                    // _res.status(MESSAGES.SUCCESSFUL.code).send(MESSAGES.SUCCESSFUL)
                }
            } else {
                _res.status(MESSAGES.BAD_REQUEST.code).send(MESSAGES.BAD_REQUEST)
            }
        })
    },

    async uploadClientMediaFile(_req, _res, _next) {

        // subdir to store media
        const dirName = 'clients'

        // file mime type allowed
        const fileMimeTypeAllowed = [
            // 'application/pdf',
            // 'application/msword',
            // 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            // 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'image/jpeg',
            'image/png',
        ];

        // const FILE_FORMAT = 'xlsx'
        // const ID = _req.params.clientId

        // main folder
        const root = 'public'

        // create folder for org if not exists
        //const DIR = createDirIfNotExist(root, dirName)
        const DIR_FULL = createDirIfNotExist(root, dirName)


        const storage = multer.diskStorage({
            destination: (_req, file, cb) => {
                cb(null, DIR_FULL)
            },
            filename: (_req, file, cb) => {
                // _req.body.fileLocalPath = DIR_FULL.split('public/')[1] + '/' + file.originalname    // splitting DIR_FULL bec we dont need the public/ in path that will be sent to the client
                cb(null, Date.now() + path.extname(file.originalname))
            }
        })

        const upload = multer({
            storage: storage,
            limits: { fileSize: 80 * 1024 * 1024 }, // 80 mb
            fileFilter: (_req, file, cb) => {
                // cb(null, true)  // allow all files. Uncomment the lines below to specify mime type
                if (fileMimeTypeAllowed.includes(file.mimetype)) {
                    cb(null, true)
                } else {
                    cb(null, false)
                    return cb(new Error(MESSAGES.INVALID_FILE_TYPE.message))
                }
            }
        })

        const uploader = upload.single('file')

        uploader(_req, _res, (_err) => {

            // if file attached
            if (_req.file) {
                if (_err) {
                    LOGGER.logError(_err);
                    _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send({ error: _err.message })
                } else {
                    _next();
                    // _res.status(MESSAGES.SUCCESSFUL.code).send(MESSAGES.SUCCESSFUL)
                }
            } else {
                _res.status(MESSAGES.BAD_REQUEST.code).send(MESSAGES.BAD_REQUEST)
            }
        })
    },

}
