const FS = require('fs')

const modules = {}


FS.readdirSync('./orm').forEach(function (file) {
  modules[file.split('.')[0].toString()] = require('./' + file)
})

module.exports = modules