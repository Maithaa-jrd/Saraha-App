import bootstrap from "./src/app.controller.js";
import path from "path";
import express from "express";
import * as dotenv from "dotenv";
import { sendEmail } from "./src/utils/email/send.email.js";

dotenv.config({ path: path.resolve("./src/config/.env") });
const app = express();
const port = process.env.PORT || 8000;

bootstrap(app, express);

app.listen(port, () => console.log(`app listening on port ${port}`));
