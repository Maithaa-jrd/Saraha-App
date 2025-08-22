import { Router } from "express";
import { deleteMessage, sendMessage } from "./services/message.service.js";
import { validation } from "../../middleware/validation.middleware.js";
import * as validators from "./message.validation.js";
const router = Router();
router.post("/", validation(validators.sendMessage), sendMessage);
// delete message
router.delete("/:messageId", deleteMessage);
router;
export default router;
