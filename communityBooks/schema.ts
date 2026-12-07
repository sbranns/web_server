import mongoose from "mongoose";

const communityBookSchema = new mongoose.Schema(
  {
    _id: String,
    authorId: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    genre: {
      type: String,
      required: true,
    },
    coverImage: String,
    datePublished: {
      type: String,
      required: true,
    },
  },
  { collection: "communityBooks" },
);

export default communityBookSchema;
