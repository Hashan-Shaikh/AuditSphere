const FS = require('fs')

const controllers = {}


FS.readdirSync('./controllers').forEach(function (file) {
  controllers[file.split('.')[0].toString()] = require('./' + file)
})

module.exports = controllers