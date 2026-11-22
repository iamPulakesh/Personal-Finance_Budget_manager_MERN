// Mongoose model recording each monthly report that was emailed, so a period is never sent twice.

import mongoose from "mongoose";
import { baseSchemaOptions } from "./schemaOptions.js";

const reportLogSchema = new mongoose.Schema(
  {
    recipient: { type: String, required: true, lowercase: true, trim: true },
    // first day of the reported period, "YYYY-MM-DD"
    periodStart: { type: String, required: true },
  },
  baseSchemaOptions,
);

// the database itself refuses a second entry for the same period
reportLogSchema.index({ recipient: 1, periodStart: 1 }, { unique: true });

export const ReportLog = mongoose.model("ReportLog", reportLogSchema);
