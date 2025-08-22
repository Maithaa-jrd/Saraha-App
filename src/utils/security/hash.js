import bcrypt from "bcrypt";
export const generateHash = ({
  plaintext = "",
  salt = process.env.SALT,
} = {}) => {
  return bcrypt.hashSync(plaintext, parseInt(salt));
};

export const compareHash = ({ plaintext, hashValue } = {}) => {
  return bcrypt.compareSync(plaintext, hashValue);
};
