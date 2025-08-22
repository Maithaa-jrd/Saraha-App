export const successResponse = ({
  res,
  message = "success",
  data = {},
  status = 200,
} = {}) => {
  return res.status(status).json({ message, data: { ...data } });
};
