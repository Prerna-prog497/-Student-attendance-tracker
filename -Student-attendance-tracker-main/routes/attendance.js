const express = require("express");
const router = express.Router();
const Student = require("../model/student");

// ✅ Middleware to protect routes
function isAuthenticated(req, res, next) {
  if (req.session && req.session.admin) {
    return next();
  }
  return res.status(401).json({ success: false, message: "Unauthorized access" });
}

// ✅ Add new student
router.post("/students", isAuthenticated, async (req, res) => {
  const { name, rollNo } = req.body;
  try {
    const student = new Student({ name, rollNo });
    await student.save();
    res.json({ success: true, message: "Student added!" });
  } catch (error) {
    console.error("Error adding student:", error);
    res.status(500).json({ success: false, message: "Error adding student" });
  }
});

// ✅ Mark attendance
router.post("/attendance", isAuthenticated, async (req, res) => {
  const { studentId, status } = req.body;
  try {
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    student.attendance.push({
      date: new Date(),
      status,
    });

    await student.save();
    res.json({ success: true, message: "Attendance marked" });
  } catch (err) {
    console.error("Error marking attendance:", err);
    res.status(500).json({ success: false, message: "Error marking attendance" });
  }
});

// ✅ View attendance report
router.get("/attendance", isAuthenticated, async (req, res) => {
  try {
    const students = await Student.find();
    const attendanceData = [];

    students.forEach((student) => {
      student.attendance.forEach((entry) => {
        attendanceData.push({
          name: student.name,
          rollNo: student.rollNo,
          status: entry.status,
          date: entry.date,
        });
      });
    });

    res.json(attendanceData);
  } catch (err) {
    console.error("Error fetching attendance:", err);
    res.status(500).json({ success: false, message: "Failed to fetch attendance data" });
  }
});

router.get("/students", isAuthenticated, async (req, res) => {
  try {
    const students = await Student.find();
    res.json(students);
  } catch (err) {
    console.error("Error fetching students:", err);
    res.status(500).json({ success: false, message: "Failed to fetch students" });
  }
});

module.exports = router;
