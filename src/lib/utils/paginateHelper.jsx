/**
 * Paginates a Mongoose model query and returns pagination metadata.
 *
 * @param {import("mongoose").Model} model - The Mongoose model to query.
 * @param {Object} options - Pagination and query options.
 * @param {Request|URL|string} options.req - The request, URL, or URL string containing query parameters.
 * @param {Object} [options.filter={}] - MongoDB filter criteria.
 * @param {Object|string} [options.sort={ createdAt: -1 }] - Sort order.
 * @param {string} [options.select=""] - Fields to select.
 * @param {Object|Array|null} [options.populate=null] - Mongoose populate options.
 * @param {number} [options.defaultLimit=10] - Default items per page.
 * @param {number} [options.maxLimit=50] - Maximum allowed items per page.
 * @returns {Promise<{ data: Array, meta: Object }>}
 */
export async function paginateHelper(
  model,
  {
    req,
    filter = {},
    sort = { createdAt: -1 },
    select = "",
    populate = null,
    defaultLimit = 10,
    maxLimit = 50,
  }
) {
  // 1. Clean & unified URL searchParams extractor
  const urlString = req instanceof Request ? req.url : req instanceof URL ? req.href : String(req || "http://localhost");
  const { searchParams } = new URL(urlString);

  // 2. Parse and sanitize page & limit safely
  const page = Math.max(1, Math.floor(Number(searchParams.get("page")) || 1));
  const requestedLimit = Math.max(1, Math.floor(Number(searchParams.get("limit")) || defaultLimit));
  const limit = Math.min(requestedLimit, maxLimit);

  // 3. Calculate document offset (skip)
  const skip = (page - 1) * limit;

  // 4. Build base Mongoose query
  let query = model.find(filter).sort(sort).skip(skip).limit(limit);

  if (select) query = query.select(select);
  if (populate) query = query.populate(populate);

  // Convert to plain JS objects for maximum performance
  query = query.lean();

  // 5. Execute data fetch and total count in parallel
  const [data, total] = await Promise.all([
    query.exec(),
    model.countDocuments(filter).exec(),
  ]);

  // 6. Calculate total pages and build metadata response
  const totalPages = Math.ceil(total / limit) || 1;

  const meta = {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };

  return { data, meta };
}
