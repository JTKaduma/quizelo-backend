import mongoose from "mongoose";
import Test from "../models/test.model.js";
import Question from "../models/question.model.js";
import User from "../models/user.model.js";
import Enrollment from "../models/enrollment.model.js";

export const createTest = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const {
      title,
      description,
      duration,
      visibility,
      questions,
      status,
      startTime,
      endTime,
    } = req.body;

    if (req.user.role !== "teacher" && req.user.role !== "admin") {
      const error = new Error("User not authorized to make this request");
      error.statusCode = 401;
      throw error;
    }

    const test = await Test.create(
      [
        {
          title,
          description,
          duration,
          createdBy: req.user.id,
          visibility,
          questions,
          status,
          startTime,
          endTime,
        },
      ],
      {
        session,
      },
    );

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      success: true,
      message: "Test created successfully",
      data: test,
    });
  } catch (error) {
    session.abortTransaction();
    session.endSession();
    next(error);
  }
};

export const createQuestion = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    if (req.user.role !== "teacher" && req.user.role !== "admin") {
      const error = new Error("User not authorized to make this request");
      error.statusCode = 401;
      throw error;
    }

    const { id: testId } = req.params;

    const testExists = await Test.findById(testId).session(session);

    if (!testExists) {
      const error = new Error("Test not found!");
      error.statusCode = 404;
      throw error;
    }

    const inputQuestions = Array.isArray(req.body.questions)
      ? req.body.questions
      : [req.body];

    if (inputQuestions.length === 0) {
      const error = new Error("At least one question is required");
      error.statusCode = 400;
      throw error;
    }

    const normalizedQuestions = inputQuestions.map((question) => ({
      testId,
      questionText: question.questionText,
      type: question.type,
      options: question.options,
      points: question.points,
    }));

    const createdQuestions = await Question.insertMany(normalizedQuestions, {
      session,
    });

    await Test.findByIdAndUpdate(
      testId,
      {
        $push: {
          questions: {
            $each: createdQuestions.map((question) => question._id),
          },
        },
      },
      { session },
    );

    await session.commitTransaction();

    res.status(201).json({
      success: true,
      message: "Questions created and added to Test",
      data: {
        count: createdQuestions.length,
        questions: createdQuestions,
      },
    });
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    next(error);
  } finally {
    session.endSession();
  }
};

export const publishTest = async (req, res, next) => {
  try {
    if (req.user.role !== "teacher" && req.user.role !== "admin") {
      const error = new Error("User not authorized to make this request");
      error.statusCode = 401;
      throw error;
    }

    if (Object.keys(req.body).length === 0) {
      const error = new Error("No data provided for this field");
      error.statusCode = 400;
      throw error;
    }

    const test = await Test.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!test) {
      const error = new Error("Test not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Test Published successfully",
      test,
    });
  } catch (error) {
    next(error);
  }
};

export const enrollStudent = async (req, res, next) => {
  try {
    if (req.user.role !== "teacher" && req.user.role !== "admin") {
      const error = new Error("User not authorized to make this request");
      error.statusCode = 401;
      throw error;
    }

    const { email } = req.body;
    const student = await User.findOne({ email: email });
    if (!student) {
      const error = new Error("Student not found");
      error.statusCode = 404;
      throw error;
    }

    const existingEnrollment = await User.findOne({
      testId: req.params._id,
      studentId: student._id,
    });

    if (existingEnrollment) {
      const error = new Error("Student already enrolled for this test");
      error.statusCode = 409;
      throw error;
    }

    const test = await User.findOne({ testId: req.params._id });
    if (!test) {
      const error = new Error("Test not found");
      error.statusCode = 404;
      throw error;
    }

    if (test.visibility !== "private") {
      const error = new Error("Enrollment does not apply for private tests");
      error.statusCode = 400;
      throw error;
    }

    const enrolled = await Enrollment.create({
      testId: req.params.id,
      studentId: student.id,
      assignedBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Student enrolled successfully",
      data: enrolled,
    });
  } catch (error) {
    next(error);
  }
};

export const showTest = async (req, res, next) => {
  try {
    let tests;

    if (req.user.role === "admin") {
      tests = await Test.find();
    } else if (req.user.role === "teacher") {
      tests = await Test.find({ createdBy: req.user._id });
    } else if (req.user.role === "student") {
      const enrolledTests = await Enrollment.find({
        studentId: req.user._id,
      }).select("testId");

      const testIds = enrolledTests.map((e) => e.testId);

      tests = await Test.find({
        $or: [{ visibility: "public" }, { _id: { $in: testIds } }],
      });
    } else {
      const error = new Error("Forbidden");
      error.statusCode = 403;
      throw error;
    }

    res.status(200).json({
      success: true,
      data: { tests },
    });
  } catch (error) {
    next(error);
  }
};

// export const getAllTest = async (req, res, next) => {
//   try {
//     if(req.user.id != "teacher"){
//       const error = new Error("Unauthorized")
//       error.statusCode = 403
//       throw error
//     }

//     const tests = await Test.find(createdBy)
//   } catch (error) {
//     next(error)
//   }
// }
