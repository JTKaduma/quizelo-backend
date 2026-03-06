import { Router } from "express";
import { getAllUsers, getUser, updateUser } from "../controllers/user.controller.js";
import authorize from "../middleware/auth.middleware.js";

const userRouter = Router();

userRouter.get("/:id", authorize, getUser);
userRouter.patch("/update/:id", authorize, updateUser);
userRouter.get("/", getAllUsers);

export default userRouter;
