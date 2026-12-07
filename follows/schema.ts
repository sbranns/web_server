import mongoose from "mongoose";

const followSchema = new mongoose.Schema(
  {
    _id: String,
    followerId: {
      type: String,
      required: true,
    },
    followingId: {
      type: String,
      required: true,
    },
    dateFollowed: {
      type: String,
      required: true,
    },
  },
  { collection: "follows" },
);

export default followSchema;
