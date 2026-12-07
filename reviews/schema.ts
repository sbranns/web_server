import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    _id: String,
    user_id: { type: String, required: true },
    username: { type: String, required: true },
    book_key: { type: String, required: true },
    book_title: { type: String, required: true },
    book_cover_id: { type: Number, default: null },
    book_cover_url: String,
    book_author: { type: String, required: true },
    bookType: {
      type: String,
      enum: ["open-library", "community"],
      default: "open-library",
    },
    rating: { type: Number, required: true, min: 1, max: 5 },
    review: { type: String, required: true },
    date_posted: { type: String, required: true },
  },
  { collection: "reviews" },
);

export default reviewSchema;
