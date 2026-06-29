/**
 * Wraps an async Express route handler and forwards any errors to next().
 * Eliminates repetitive try/catch blocks in every controller.
 *
 * @param {Function} fn - Async route handler (req, res, next) => Promise
 * @returns {Function} Express middleware
 *
 * @example
 * export const getResume = asyncHandler(async (req, res) => {
 *   const resume = await Resume.findById(req.params.id);
 *   res.json({ success: true, data: { resume } });
 * });
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
