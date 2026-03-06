import express from "express";
import connectToDatabase from "./database/mongodb.js";
import authRouter from "./routes/auth.routes.js";
import errorMiddleware from "./middleware/error.middleware.js";
import userRouter from "./routes/user.routes.js";
import testRouter from "./routes/test.routes.js";

const app = express();

app.use(express.json());

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/tests", testRouter);

app.use(errorMiddleware);

app.get("/", (req, res) => {
  res.send("Working...");
});

app.listen(5500, async () => {
  console.log("Working on http://localhost:5500");
  await connectToDatabase();
});
