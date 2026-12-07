import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    _id: String,
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    firstName: String,
    lastName: String,
    bio: String,
    profileImage: String,
    dateJoined: { type: String, required: true },
    showName: Boolean,
    role: {
      type: String,
      enum: ["critic", "author", "admin"],
      required: true,
    },
    isTopCritic: Boolean,
    genres: [String],
    watchlist: [String],
  },
  { collection: "users" },
);

export default userSchema;
