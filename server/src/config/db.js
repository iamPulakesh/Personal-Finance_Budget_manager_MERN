// Opens and closes the MongoDB connection through Mongoose.

import mongoose from "mongoose";

export function connectDb(uri) {
  return mongoose.connect(uri);
}

export function disconnectDb() {
  return mongoose.disconnect();
}
