const MODELS = require('../models/index')
const CRYPTO = require('../helpers/crypto.service')
const MESSAGES = require('../helpers/messages.service')
const TOKEN_SERVICE = require('../helpers/token.service')
const VALIDATOR = require('../validators/index.validator').user
const MAILER = require('../helpers/mailer.service')
const LOGGER = require('../helpers/logger.service')
const SEQUELIZE = require('../models/index')
const URL = require('../helpers/url.service')
const DB_LAYER = require('../orm/index.orm')
const PAGE = require('../helpers/pagination.service')

module.exports = {
  // create request
  async create(_req, _res) {
    try {
      // decrypt data from flight
      _req.body.password = CRYPTO.decrypt(_req.body.password, true)


      // encrypt records before storing


      // Token is equal to Token + digest(email). Appending email digest ensure uniqueness
      _req.body.token = URL.encode(TOKEN_SERVICE.generateToken() + CRYPTO.generateHash(_req.body.email))  // removes / and . from token thus making it URL friendly
      _req.body.password = CRYPTO.generateHash(_req.body.password)

      // create record
      _req.body.lastLogin = new Date();
      const OBJ = await DB_LAYER.user.create(_req.body)

      // send activation email
      const emailBody = 'Please click on the link below to activate your account:\n' + process.env.CLIENT_DOMAIN + '/user/auth/activate/' + _req.body.token
      const mailStatus = await MAILER.send(_req.body.email, 'Account Activation Link', emailBody)

      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_CREATE.code).send(MESSAGES.SUCCESSFUL_CREATE)
    } catch (_error) {
      LOGGER.logError(_error)
      if (_error.errors[0].message) {
        _res.status(MESSAGES.USER_ALREADY_EXIST.code).send(MESSAGES.USER_ALREADY_EXIST)
      } else {
        _res.status(MESSAGES.BAD_REQUEST.code).send(_error)
      }
    }
  },

  // login user with email password request
  async login(_req, _res) {
    try {
      // update lastLogin
      await DB_LAYER.user.update({
        email: _res.locals.user.email
      }, {
        lastLogin: new Date()
      })

      // generate JWT token
      const JWT_TOKEN = TOKEN_SERVICE.generateJWTToken(_res.locals.user)

      // send response with JWT token
      _res.status(MESSAGES.SUCCESSFUL_LOGIN.code).json({
        code: MESSAGES.SUCCESSFUL_LOGIN.code,
        message: MESSAGES.SUCCESSFUL_LOGIN.message,
        token: JWT_TOKEN
      })
    } catch (_error) {
      LOGGER.logError(_error)
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
    }
  },

  // update by id request
  async updateById(_req, _res) {
    try {
      if (_req.body.password) {
        _req.body.password = CRYPTO.decrypt(_req.body.password, true);
        _req.body.password = CRYPTO.generateHash(_req.body.password);
      }


      await DB_LAYER.user.updateById(_req.params.id, _req.body)
      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_UPDATE.code).send(MESSAGES.SUCCESSFUL_UPDATE)
    } catch (_error) {
      LOGGER.logError(_error)
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
    }
  },

  // activate user account via email confirmation request
  async activate(_req, _res) {
    // token validation
    if (_req.params.token == null || _req.params.token === '') {
      _res.status(MESSAGES.BAD_REQUEST.code).send(MESSAGES.BAD_REQUEST)
    } else {
      try {
        const TOKEN = URL.encode(_req.params.token)

        // get user by token
        const user = await DB_LAYER.user.findOne({ token: TOKEN })

        if (user) {
          // refresh token and activate
          const TOKEN_NEW = URL.encode(TOKEN_SERVICE.generateToken() + CRYPTO.generateHash(user.dataValues.email))

          try {
            await DB_LAYER.user.update({
              token: TOKEN
            }, {
              isActive: true,
              token: TOKEN_NEW
            })

            _res.status(MESSAGES.SUCCESSFUL_UPDATE.code).send(MESSAGES.SUCCESSFUL_UPDATE)
          } catch (_error) {
            LOGGER.logError(_error)
            _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
          }

        } else {
          _res.status(MESSAGES.ACTIVATION_FAILED.code).send(MESSAGES.ACTIVATION_FAILED)
        }

      } catch (_error) {
        LOGGER.logError(_error)
        _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
      }
    }
  },

  // get by id request
  async getById(_req, _res) {
    try {
      // condition
      let condition = {
        id: _req.params.id
      }

      const OBJ = await DB_LAYER.user.getOne(condition)

      OBJ.password = CRYPTO.encrypt(OBJ.password, true)

      // Send success response
      _res.status(MESSAGES.SUCCESSFUL.code).send(OBJ)
    } catch (_error) {
      LOGGER.logError(_error)
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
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
        OBJ = await DB_LAYER.user.getAll(['token', 'password'], limit, offset, condition)
        // todo: crypto logic. Hint: generalise by restructuring
      } else {
        OBJ = await DB_LAYER.user.getAll(['token', 'password'], 0, 0, condition)

        OBJ.forEach(_item => {
          _item.password = CRYPTO.encrypt(_item.password)
        })
      }


      // Send success response
      _res.status(MESSAGES.SUCCESSFUL.code).send(OBJ)
    } catch (_error) {
      LOGGER.logError(_error)
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
    }
  },

  // soft delete by id request
  async deleteSoft(_req, _res) {
    try {
      await DB_LAYER.user.softDeleteByCondition({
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
      await DB_LAYER.user.deleteByCondition({
        id: _req.params.id
      })
      // Send success response
      _res.status(MESSAGES.SUCCESSFUL_DELETE.code).send(MESSAGES.SUCCESSFUL_DELETE)
    } catch (_error) {
      LOGGER.logError(_error)
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
    }
  },

  // send reset password email request
  // todo: check if requester is the same guy (email in token == email to reset)
  async sendResetPasswordEmail(_req, _res) {
    try {
      if (!_req.body.email) {
        _res.status(MESSAGES.BAD_REQUEST.code).send(MESSAGES.BAD_REQUEST)
      } else {
        // get user by email
        const user = await DB_LAYER.User.findOne({ email: _req.body.email })

        // if user exists
        if (user) {
          // generate new token to send via email
          const NEW_TOKEN = URL.encode(TOKEN_SERVICE.generateToken() + CRYPTO.generateHash(_req.body.email))
          // refresh token
          user.token = NEW_TOKEN
          // send activation email
          const emailBody = 'Please click on the link below to reset your password:\n' + process.env.CLIENT_DOMAIN + '/user/auth/reset/' + NEW_TOKEN
          const mailStatus = await MAILER.send(user.email, 'Account Activation Link', emailBody)
          // save user token
          await user.save()
          // send success message only if email sent successfully
          _res.status(MESSAGES.SUCCESSFUL_RESET_PASSWORD.code).send(MESSAGES.SUCCESSFUL_RESET_PASSWORD)
        } else {
          _res.status(MESSAGES.USER_NOT_FOUND.code).send(MESSAGES.USER_NOT_FOUND)
        }
      }
    } catch (_error) {
      LOGGER.logError(_error)
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
    }
  },

  // update password request
  async resetPassword(_req, _res) {
    try {
      if (!_req.body.password) {
        _res.status(MESSAGES.BAD_REQUEST.code).send(MESSAGES.BAD_REQUEST)
      } else {
        const TOKEN = URL.encode(_req.params.token)

        // get user by token
        const user = await DB_LAYER.User.findOne({ token: TOKEN })

        // if user exists
        if (user) {
          // generate new token to send via email
          const NEW_TOKEN = URL.encode(TOKEN_SERVICE.generateToken() + CRYPTO.generateHash(user.email))
          // refresh token and password
          user.token = NEW_TOKEN
          user.password = CRYPTO.generateHash(CRYPTO.decrypt(_req.body.password))
          // save user token
          await user.save()
          // send success message only if email sent successfully
          _res.status(MESSAGES.SUCCESSFUL_RESET_PASSWORD.code).send(MESSAGES.SUCCESSFUL_RESET_PASSWORD)
        } else {
          _res.status(MESSAGES.INVALID_TOKEN.code).send(MESSAGES.INVALID_TOKEN)
        }
      }
    } catch (_error) {
      LOGGER.logError(_error)
      _res.status(MESSAGES.INTERNAL_SERVER_ERROR.code).send(_error)
    }
  }
}
