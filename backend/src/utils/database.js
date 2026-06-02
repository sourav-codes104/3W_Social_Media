import mongoose from "mongoose";

export function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}
