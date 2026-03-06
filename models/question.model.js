import mongoose from "mongoose";

const optionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },
    isCorrect: {
      type: Boolean,
      default: false,
    },
  },
  {
    _id: false,
  },
);

const questionSchema = new mongoose.Schema(
  {
    testId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Test",
      required: true,
      index: true,
    },
    questionText: {
      type: String,
      required: [true, "Question is required"],
      trim: true,
    },
    type: {
      type: String,
      enum: ["single", "multiple", "true_false"],
      default: "single",
    },
    options: {
      type: [optionSchema],
      validate: {
        validator: (v) => v.length >= 2,
        message: "Question must have at least 2 options",
      }
    },
    points: {
      type: Number,
      required: [true, "AssigTB8083ning points is required"],
      min: 1.
    },
  },
  {
    timestamps: true,
  },
);

const Question = mongoose.model("Question", questionSchema);

export default Question;
