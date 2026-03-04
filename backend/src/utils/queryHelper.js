const applyQueryFilters = async (queryBuilder, tableName, reqQuery, searchFields = []) => {
    let { q, page = 1, pageSize = 10, sort } = reqQuery;

    page = Math.max(parseInt(page) || 1, 1);
    pageSize = Math.min(Math.max(parseInt(pageSize) || 10, 1), 100);

    // Search
    if (q && searchFields.length > 0) {
        queryBuilder.where(function () {
            searchFields.forEach((field, index) => {
                if (index === 0) {
                    this.where(`${tableName}.${field}`, 'like', `%${q}%`);
                } else {
                    this.orWhere(`${tableName}.${field}`, 'like', `%${q}%`);
                }
            });
        });
    }

    // Clone for count
    const countQuery = queryBuilder.clone().clearSelect().clearOrder();
    const countResult = await countQuery.count(`${tableName}.id as total`).first();
    const total = countResult ? parseInt(countResult.total) : 0;

    // Sort
    if (sort) {
        const [field, order] = sort.split(':');
        if (field && (order === 'asc' || order === 'desc')) {
            queryBuilder.orderBy(`${tableName}.${field}`, order);
        }
    } else {
        queryBuilder.orderBy(`${tableName}.id`, 'desc');
    }

    // Pagination
    const data = await queryBuilder.limit(pageSize).offset((page - 1) * pageSize);

    return {
        data,
        meta: {
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize)
        }
    };
};

module.exports = { applyQueryFilters };
