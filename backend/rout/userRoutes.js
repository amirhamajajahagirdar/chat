import express from "express";
import { searchUsers, getCurrentChatters } from "../routController/userHandlerController.js";
import { isLogin } from "../middleware/islogin.js";

const router = express.Router();

router.get("/search", isLogin, searchUsers);
router.get("/currentchatters", isLogin, getCurrentChatters);

export default router;