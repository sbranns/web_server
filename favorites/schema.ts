import mongoose from "mongoose";

const favoriteSchema = new mongoose.Schema(
  {
    _id: String,
    userId: { type: String, required: true },
    bookKey: { type: String, required: true },
    bookTitle: { type: String, required: true },
    bookCoverId: { type: Number, default: null },
    bookCoverUrl: String,
    bookAuthor: { type: String, required: true },
    bookType: {
      type: String,
      enum: ["open-library", "community"],
      default: "open-library",
      required: true,
    },
    dateAdded: { type: String, required: true },
  },
  { collection: "favorites" },
);

export default favoriteSchema;
