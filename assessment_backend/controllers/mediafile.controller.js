const MESSAGES = require('../helpers/messages.service')
const LOGGER = require('../helpers/logger.service')
const CRYPTO = require('../helpers/crypto.service')
const DB_LAYER = require('../orm/index.orm')
const PAGE = require('../helpers/pagination.service')
const DIRECTORY_SERVICE = require('../helpers/directory.service')
var path = require('path')
const fs = require('fs');
const db = require('../models/index')

module.exports = {

  async attachToAssessment(_req, _res) {
    try {

      let fileData = {
        systemFileName: _req.file.filename,
        title: _req.file.originalname,
        caption: _req.body.caption,
        questionId: _req.body.questionId,
        assessmentId: _req.body.assessmentId,
        fieldtypeId: _req.body.fieldtypeId,
        type: _req.file.mimetype,
        isDeleted: false,
      }

      const obj = await DB_LAYER.mediafile.create(fileData);

      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(obj)
    }
    catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  /**
   * Request Handler to return a list of media files and their information
   * @param {*} _req 
   * @param {*} _res 
   */
  async getAttachedMedia(_req, _res) {
    try {

      const media = await DB_LAYER.mediafile.getAll([], 0, 0, { assessmentId: _req.params.assessmentId });

      let obj = [];

      // Iterates through all files and creates an array of object with caption and download url of the files
      media.forEach(file => {

        if (fs.existsSync(path.join(process.cwd(), 'public', 'mediafile', _req.params.assessmentId, file.systemFileName))) {
          obj.push({
            caption: file.caption || '-',
            fileName: file.systemFileName.split('.')[0],
            fileExtension: file.systemFileName.split('.')[1]
          })
        }

      })

      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(obj)
    }
    catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  /**
   * Request handler that sends request media file 
   * @param {*} _req 
   * @param {*} _res 
   */
  async downloadFile(_req, _res) {
    try {

      const { file, fileExtension, assessmentId } = _req.query

      const filePath = `${assessmentId}/${file}.${fileExtension}`

      const fileDirectoryPath = path.join('public', 'mediafile', filePath);

      // sets the type of header by checking the file type
      const getContentTypeAndExtension = (fileExtension) => {
        switch (fileExtension.toLowerCase()) {
          case 'jpeg':
          case 'jpg':
            return { contentType: 'image/jpeg' };
          case 'png':
            return { contentType: 'image/png' };
          default:
            return { contentType: 'application/octet-stream' }; // Default to 'bin' if the file type is not recognized
        }
      }

      // Get the content type and file extension based on the file name
      const { contentType } = getContentTypeAndExtension(fileExtension);

      // Set the response headers
      _res.set('Content-Disposition', `attachment; filename=${file}.${fileExtension}`);
      _res.set('Content-Type', contentType);

      // Send the file as an attachment
      if (fs.existsSync(fileDirectoryPath)) {
        _res.sendFile(path.join(process.cwd(), fileDirectoryPath), (err) => {
          if (err) {
            console.error('Error sending file:', err);
            LOGGER.logError(err)
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(err)
          } else {
            console.log('File Sent:', file, filePath);
          }
        });
      }

    }
    catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },


  async deleteAttachement(_req, _res) {
    try {

      let result = undefined
      let condition = {
        id: _req.params.id,
      }
      const obj = await DB_LAYER.mediafile.getOne(condition)

      const filePath = `${obj.assessmentId}/${obj.systemFileName}`
      const fileDirectoryPath = path.join('public', 'mediafile', filePath);

      if (fs.existsSync(fileDirectoryPath)) {

        result = await db.sequelize.transaction(async (t) => {
          fs.unlinkSync(fileDirectoryPath, { transaction: t })
          await DB_LAYER.mediafile.softDeleteByCondition(condition, { transaction: t });
          return MESSAGES.SUCCESSFUL_CREATE.code
        })

      }

      if (result == MESSAGES.SUCCESSFUL_CREATE.code) {
        return _res.status(result).send(200)
      }
      else {
        return _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
      }

    }
    catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },


  // create request
  async create(_req, _res) {
    try {


      const OBJ = await DB_LAYER.mediafile.create(_req.body)
      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send({ id: OBJ.id })
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  /**
   * Bulk Creates Records and Bulk Updates the existing ones
   * @param {*} _req 
   * @param {*} _res 
   */
  async createBulkOrUpdateExisting(_req, _res) {
    try {

      const OBJ = await DB_LAYER.mediafile.bulkCreateOrUpdateExisting(_req.body.data)

      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(OBJ)
    }
    catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  // create bulk request
  async createBulk(_req, _res) {
    try {


      const OBJ = await DB_LAYER.mediafile.createBulk(_req.body.data)
      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(OBJ)
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  // update by id request
  async updateById(_req, _res) {
    try {


      await DB_LAYER.mediafile.update({
        id: _req.params.id
      }, _req.body)
      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_UPDATE.code).send(MESSAGES.SUCCESSFUL_UPDATE)
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  // get by id request
  async getById(_req, _res) {
    try {
      // condition
      let condition = {
        id: _req.params.id
      }

      const OBJ = await DB_LAYER.mediafile.getOne(condition)


      // Send success response
      _res.status(MESSAGES.SUCCESSFUL.code).send(OBJ)
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  // get all request
  async getAll(_req, _res) {
    try {
      // check if get all or get page
      const { page, size } = _req.query;

      let condition = {}   // add conditions here or send condition json from UI (leave blank to get all)

      let OBJ;    // store data in this variable

      if (page && size) {
        const { limit, offset } = PAGE.getPagination(page, size);
        OBJ = await DB_LAYER.mediafile.getAll([], limit, offset, condition)
      } else {
        OBJ = await DB_LAYER.mediafile.getAll([], 0, 0, condition)
      }



      // Send success response
      _res.status(MESSAGES.SUCCESSFUL.code).send(OBJ)
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  // soft delete by id request
  async deleteSoft(_req, _res) {
    try {
      await DB_LAYER.mediafile.softDeleteByCondition({
        id: _req.params.id
      })
      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_DELETE.code).send(MESSAGES.SUCCESSFUL_DELETE)
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  // hard delete by id request
  async delete(_req, _res) {
    try {
      await DB_LAYER.mediafile.deleteByCondition({
        id: _req.params.id
      })
      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_DELETE.code).send(MESSAGES.SUCCESSFUL_DELETE)
    } catch (_error) {
      LOGGER.logError(_error)
      MESSAGES.INTERNAL_SERVER_ERROR.details = _error
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(MESSAGES.INTERNAL_SERVER_ERROR)
    }
  },

  async uploadMedia(_req, _res) {
    try {
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send({
        localPath: _req.body.fileLocalPath
      })
    } catch (_error) {
      LOGGER.logError(_error)
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
    }
  },

  // get all documents by task id
  async getMedia(_req, _res) {
    try {
      // Get base path
      const baseDirPath = path.join(__dirname, '..', 'public', _req.params.moduleName);

      const files = {
        basePath: 'records/' + _req.params.resourceId + '/',
        files: DIRECTORY_SERVICE.getAllFilesInDirectory(path.join(baseDirPath, '/', _req.params.resourceId))
      }

      // Send success response
      _res.status(MESSAGES.SUCCESSFUL.code).send(files)
    } catch (_error) {
      LOGGER.logError(_error)
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
    }
  },
}
