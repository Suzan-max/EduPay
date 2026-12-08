import cors from "cors";
import express from "express";
import { env } from "./env.js";
import { schoolsRouter } from "./routes/schools.js";
import { studentsRouter } from "./routes/students.js";
import { parentsRouter } from "./routes/parents.js";
import { paymentsRouter } from "./routes/payments.js";
import { demoRouter } from "./routes/demo.js";
import { listStudentsWithWallet } from "./models/students.js";
import { watchStudentWallet } from "./stellar/horizonListener.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/schools", schoolsRouter);
app.use("/", studentsRouter);
app.use("/", parentsRouter);
app.use("/", paymentsRouter);
app.use("/", demoRouter);

for (const student of listStudentsWithWallet()) {
  if (student.stellar_public_key) {
    watchStudentWallet(student.id, student.stellar_public_key);
  }
}

app.listen(env.port, () => {
  console.log(`EduPay API listening on port ${env.port}`);
});
