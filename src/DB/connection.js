import mongoose from "mongoose";

const connectDB = async () => {
  await mongoose
    .connect(process.env.DB_URI)
    .then((res) => {
      console.log("database connected");
    })
    .catch((err) => {
      console.log("error connecting, ", err);
    });
};
export default connectDB;
