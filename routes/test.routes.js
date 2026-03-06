import { Router } from "express";
import {
  createQuestion,
  createTest,
  enrollStudent,
  publishTest,
  showTest,
} from "../controllers/test.controller.js";
import authorize from "../middleware/auth.middleware.js";

const testRouter = Router();


//id is testID not userID
//Look at this again
testRouter.post("/create", authorize, createTest);
testRouter.patch("/:id/publish", authorize, publishTest);
testRouter.post("/:id/questions", authorize, createQuestion);
testRouter.post("/:id/enroll", authorize, enrollStudent);
testRouter.get("/available", authorize, showTest);

export default testRouter;
