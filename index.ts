import express from "express";
import ReviewsRoute from "./reviews/routes";
import BooksRoutes from "./books/routes";
import db from "./data";
import cors from "cors";
import AuthorsRoutes from "./authors/routes";
import UsersRoutes from "./users/routes";
import session, { type SessionOptions } from "express-session";
import "dotenv/config";
import FollowsRoutes from "./follows/routes";
import CommunityBooksRoutes from "./communityBooks/routes";
import mongoose from "mongoose";

try {
  const response = await fetch("https://example.com");
  console.log("Example.com test:", response.status);
} catch (error) {
  console.error("Example.com test failed:", error);
}

try {
  const response = await fetch(
    "https://openlibrary.org/search.json?q=fiction&limit=1",
  );
  console.log("Open Library test:", response.status);
} catch (error) {
  console.error("Open Library test failed:", error);
}

const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING ||
  "mongodb://127.0.0.1:27017/bookshelf";
await mongoose.connect(CONNECTION_STRING);
console.log("Connected to MongoDB:", mongoose.connection.name);
const app = express();

app.use(
  cors({
    credentials: true,
    origin: process.env.CLIENT_URL || "http://localhost:3000",
  }),
);

const sessionOptions: SessionOptions = {
  secret: process.env.SESSION_SECRET || "bookshelf-secret",
  resave: false,
  saveUninitialized: false,
};

if (process.env.SERVER_ENV !== "development") {
  sessionOptions.proxy = true;
  sessionOptions.cookie = {
    sameSite: "none",
    secure: true,
  };
}

app.use(session(sessionOptions));
app.use(express.json());

BooksRoutes(app);
ReviewsRoute(app);
AuthorsRoutes(app);
UsersRoutes(app);
FollowsRoutes(app);
CommunityBooksRoutes(app);

app.listen(process.env.PORT || 4000);
