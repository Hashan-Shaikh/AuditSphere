module.exports = {
  logError (_error) {
    if (process.env.LOGGING === 'true') {
      console.error(_error)
    }
  }
}
