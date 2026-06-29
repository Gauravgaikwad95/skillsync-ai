/**
 * Reusable Mongoose pagination helper.
 *
 * @param {Model}  Model    - Mongoose model
 * @param {Object} query    - Filter query object
 * @param {Object} options  - { page, limit, sort, select, populate }
 * @returns {Object}        - { data, pagination }
 *
 * @example
 * const result = await paginate(Resume, { user: userId }, {
 *   page: 1, limit: 10, sort: { createdAt: -1 }, select: '-content'
 * });
 */
export async function paginate(Model, query = {}, options = {}) {
  const {
    page = 1,
    limit = 10,
    sort = { createdAt: -1 },
    select = '',
    populate = null,
  } = options;

  const pageNum  = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
  const skip     = (pageNum - 1) * limitNum;

  let dbQuery = Model.find(query).sort(sort).skip(skip).limit(limitNum);
  if (select)   dbQuery = dbQuery.select(select);
  if (populate) dbQuery = dbQuery.populate(populate);

  const [data, total] = await Promise.all([
    dbQuery.exec(),
    Model.countDocuments(query),
  ]);

  const pages = Math.ceil(total / limitNum);

  return {
    data,
    pagination: {
      total,
      page:    pageNum,
      limit:   limitNum,
      pages,
      hasNext: pageNum < pages,
      hasPrev: pageNum > 1,
    },
  };
}

/**
 * Parse pagination params from Express req.query with safe defaults.
 */
export function getPaginationParams(query) {
  return {
    page:  Math.max(1,   parseInt(query.page  || '1')),
    limit: Math.min(100, parseInt(query.limit || '10')),
  };
}
