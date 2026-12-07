import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("CommunityBookModel", schema);

export default model;
