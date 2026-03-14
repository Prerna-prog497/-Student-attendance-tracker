const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
  date: String,
  status: String
});

const studentSchema = new mongoose.Schema({
  name: String,
  rollNo: String,
  attendance: [attendanceSchema]
});

// 👇 This line must use mongoose.model
module.exports = mongoose.model("Student", studentSchema);
