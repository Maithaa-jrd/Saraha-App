export const asyncHandler = (fn) => {
  return async (req, res, next) => {
    fn(req, res, next).catch((error) => {
      return next(new Error(error, { cause: error.cause }));
    });
  };
};

export const globalErrorHandler = (error, req, res, next) => {
  if (process.env.MODE == "DEV") {
    return res
      .status(error.status || 500)
      .json({ message: error.message, error: error, stack: error.stack });
  }
  return res
    .status(error.status || 500)
    .json({ message: error.message, error: error });
};
