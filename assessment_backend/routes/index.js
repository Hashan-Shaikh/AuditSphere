const EXPRESS = require('express')
const ROUTER = EXPRESS.Router()
const FS = require('fs')

FS.readdirSync('./routes').forEach(function (file) {
  // check for subdirectories
  if (!file.includes('.js')) {
    FS.readdirSync('./routes/' + file).forEach(function (subFile) {
      ROUTER.use('/' + file + '/' + subFile.split('.')[0].toString(), require('./' + file + '/' + subFile))
    })
  } else {
    if (file.split('.')[0].toString() !== 'index') {
      ROUTER.use('/' + file.split('.')[0].toString(), require('./' + file))
    }
  }
})

module.exports = ROUTER
