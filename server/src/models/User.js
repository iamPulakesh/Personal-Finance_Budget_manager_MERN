// Mongoose model for a user account.

import mongoose from "mongoose";
import { NAME_MAX_LENGTH } from "../constants/validation.js";
import { baseSchemaOptions } from "./schemaOptions.js";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: NAME_MAX_LENGTH },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
  },
  baseSchemaOptions,
);

export const User = mongoose.model("User", userSchema);
