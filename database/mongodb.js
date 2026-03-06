import mongoose from "mongoose";
import { MONGODB_URI } from "../config/env.js";

if (!MONGODB_URI) {
  throw new Error("No MongoDB URI available");
}

const connectToDatabase = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to Database successfully");
  } catch (error) {
    console.error("Couldn't connect to Database", error);
    process.exit(1);
  }
};

export default connectToDatabase;
