import { Router } from "express";
import { signInUser, signOutUser, signUpUser } from "../controllers/auth.controller.js";

const authRouter = Router();

authRouter.post("/sign-up", signUpUser)
authRouter.post("/sign-in", signInUser)
authRouter.post("/sign-out", signOutUser)

export default authRouter