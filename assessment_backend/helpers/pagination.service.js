module.exports = {
    getPagination (page, size) {
        const limit = size ? +size : process.env.DEFAULT_PAGE_SIZE || 10;
        const offset = page ? page * limit : 0;

        return {limit, offset};
    }
}