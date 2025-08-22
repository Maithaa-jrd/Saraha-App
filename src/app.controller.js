import authController from "./modules/auth/auth.controller.js";
import userController from "./modules/user/user.controller.js";
import messageController from "./modules/message/message.controller.js";
import connectDB from "./DB/connection.js";
import cors from "cors";
import { globalErrorHandler } from "./utils/error/error.js";

export const bootstrap = async (app, express) => {
  app.use(cors());
  await connectDB();
  app.use(express.json());
  app.use("/auth", authController);
  app.use("/user", userController);
  app.use("/message", messageController);
  app.all("*", (req, res) => {
    res.status(404).json({ success: false, message: "page not found" });
  });
  app.use(globalErrorHandler);
};

export default bootstrap;
