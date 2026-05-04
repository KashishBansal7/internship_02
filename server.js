import express from "express";
import cors from "cors";
import db from "./config/db.js";

const app = express();

app.use(cors());
app.use(express.json());

/* TEST ROUTE */
app.get("/", (req, res) => {
  res.send("Backend running successfully");
});

/* PAGE-1 : SAVE BASIC DETAILS */
app.post("/survey", (req, res) => {
  const {
    unit_name,
    salary_category,
    grade,
    age_group,
    posting_level
  } = req.body;

  if (!unit_name || !salary_category || !grade || !age_group || !posting_level) {
    return res.status(400).json({
      message: "All fields are required"
    });
  }

  const sql = `
    INSERT INTO survey_responses
    (unit_name, salary_category, grade, age_group, posting_level)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [unit_name, salary_category, grade, age_group, posting_level],
    (err, result) => {
      if (err) {
        console.error("DB Error:", err);
        return res.status(500).json({
          message: "Database error"
        });
      }

      res.status(200).json({
        message: "Basic survey details saved successfully ✅",
        surveyId: result.insertId
      });
    }
  );
});

/* PAGE-2 : SAVE QUESTIONS & ANSWERS */
app.post("/submit-survey", (req, res) => {
  const { surveyId, answers } = req.body;

  if (!surveyId || !answers) {
    return res.status(400).json({
      message: "surveyId or answers missing"
    });
  }

  const sql = `
    UPDATE survey_responses
    SET q1 = ?, q2 = ?, q3 = ?, q4 = ?, q5 = ?
    WHERE id = ?
  `;

  const values = [
    answers[0],
    answers[1],
    answers[2],
    answers[3],
    answers[4],
    surveyId
  ];

  db.query(sql, values, (err) => {
    if (err) {
      console.error("DB Error:", err);
      return res.status(500).json({
        message: "Failed to save survey answers"
      });
    }

    res.status(200).json({
      message: "Survey answers saved successfully ✅"
    });
  });
});

/* =======================
   STEP-4 : FETCH SURVEY RESULTS (NEW)
======================= */
app.get("/survey-results", (req, res) => {
  const sql = `
    SELECT q1, q2, q3, q4, q5
    FROM survey_responses
    WHERE q1 IS NOT NULL
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("DB Error:", err);
      return res.status(500).json({
        message: "Failed to fetch survey results"
      });
    }

    res.status(200).json(results);
  });
});

/* SERVER START */
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
