const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "db",
  user: "root",
  password: "rootpass",
  database: "beautydb",
  charset: "utf8mb4"
});

db.connect((err) => {
  if (err) {
    console.log(err);
    return;
  }

  db.query("SET NAMES utf8mb4");
  console.log("Connected to MySQL");
});

function isValidTime(time) {
  const allowedTimes = [
    "09:00", "10:00", "11:00", "12:00", "13:00",
    "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"
  ];

  return allowedTimes.includes(time);
}

app.get("/appointments", (req, res) => {
  db.query(
    "SELECT * FROM appointments ORDER BY appointment_date ASC, appointment_time ASC",
    (err, rows) => {
      if (err) {
        res.status(500).json({ error: "Database error" });
        return;
      }

      res.json(rows);
    }
  );
});

app.post("/appointments", (req, res) => {
  const clientName = req.body.client_name;
  const phone = req.body.phone;
  const service = req.body.service;
  const appointmentDate = req.body.appointment_date;
  const appointmentTime = req.body.appointment_time;

  if (!isValidTime(appointmentTime)) {
    res.status(400).json({
      error: "Часовете трябва да са кръгли и в работното време от 09:00 до 20:00."
    });
    return;
  }

  db.query(
    "SELECT * FROM appointments WHERE appointment_date = ? AND appointment_time = ?",
    [appointmentDate, appointmentTime],
    (err, rows) => {
      if (err) {
        res.status(500).json({ error: "Database error" });
        return;
      }

      if (rows.length > 0) {
        res.status(400).json({
          error: "Този час вече е зает. Моля, изберете друг."
        });
        return;
      }

      db.query(
        "INSERT INTO appointments (client_name, phone, service, appointment_date, appointment_time) VALUES (?, ?, ?, ?, ?)",
        [clientName, phone, service, appointmentDate, appointmentTime],
        (err) => {
          if (err) {
            res.status(500).json({ error: "Database error" });
            return;
          }

          res.json({ message: "Appointment saved" });
        }
      );
    }
  );
});

app.delete("/appointments/:id", (req, res) => {
  const id = req.params.id;

  db.query("DELETE FROM appointments WHERE id = ?", [id], (err) => {
    if (err) {
      res.status(500).json({ error: "Database error" });
      return;
    }

    res.json({ message: "Appointment deleted" });
  });
});

app.listen(PORT, () => {
  console.log("Backend running on port " + PORT);
});