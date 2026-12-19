export function errorHandler(err, req, res, next) {
  console.error(err.stack);

  return res.status(err.status || 500).json({
    status: false,
    message: err.message || "Internal Server Error",
  });
}