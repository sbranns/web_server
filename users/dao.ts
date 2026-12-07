import { v4 as uuidv4 } from "uuid";
import UserModel from "./model";
import ReviewModel from "../reviews/model";
import FavoriteModel from "../favorites/model";

export default function UsersDao() {
  const findUserById = (id: string) => UserModel.findById(id);

  const findAllUsers = () => UserModel.find();

  const findUserByUsername = (username: string) =>
    UserModel.findOne({ username });

  function findUserReviews(userId: string, limit?: number) {
    let query = ReviewModel.find({ user_id: userId }).sort({
      date_posted: -1,
    });

    if (limit) {
      query = query.limit(limit);
    }

    return query;
  }

  function findUserFavorites(userId: string, limit?: number) {
    let query = FavoriteModel.find({ userId }).sort({
      dateAdded: -1,
    });

    if (limit) {
      query = query.limit(limit);
    }

    return query;
  }

  const createUser = (user) => {
    const newUser = {
      ...user,
      _id: uuidv4(),
      dateJoined: new Date().toISOString().split("T")[0],
    };

    return UserModel.create(newUser);
  };

  const findUserByCredentials = (username, password) =>
    UserModel.findOne({ username, password }).select("+password");

  const updateUser = (userId: string, updates) =>
    UserModel.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true },
    );

  const addFavorite = async (userId, book) => {
    const bookType: "open-library" | "community" =
      book.bookType === "community" ? "community" : "open-library";

    const existingFavorite = await FavoriteModel.findOne({
      userId,
      bookKey: book.bookKey,
      bookType,
    });

    if (existingFavorite) {
      return existingFavorite;
    }

    const newFavorite = {
      _id: uuidv4(),
      userId,
      bookKey: book.bookKey,
      bookTitle: book.bookTitle,
      bookCoverId: book.bookCoverId ?? null,
      bookCoverUrl: book.bookCoverUrl || "",
      bookAuthor: book.bookAuthor,
      bookType,
      dateAdded: new Date().toISOString(),
    };

    return FavoriteModel.create(newFavorite);
  };

  const deleteFavorite = (
    userId,
    bookKey,
    bookType: "open-library" | "community" = "open-library",
  ) =>
    FavoriteModel.deleteOne({
      userId,
      bookKey,
      bookType,
    });

  const addToWatchlist = async (adminId: string, userId: string) => {
    const admin = await UserModel.findById(adminId);
    const user = await UserModel.findById(userId);

    if (!admin || admin.role !== "admin" || !user || adminId === userId) {
      return null;
    }

    return UserModel.findOneAndUpdate(
      { _id: adminId, role: "admin" },
      { $addToSet: { watchlist: userId } },
      { new: true },
    );
  };

  const removeFromWatchlist = (adminId: string, userId: string) =>
    UserModel.findOneAndUpdate(
      { _id: adminId, role: "admin" },
      { $pull: { watchlist: userId } },
      { new: true },
    );

  const updateTopCritic = (userId: string, isTopCritic: boolean) =>
    UserModel.findOneAndUpdate(
      { _id: userId, role: "critic" },
      { $set: { isTopCritic } },
      { new: true },
    );

  return {
    findAllUsers,
    findUserById,
    findUserByUsername,
    findUserReviews,
    findUserFavorites,
    createUser,
    findUserByCredentials,
    updateUser,
    addFavorite,
    deleteFavorite,
    addToWatchlist,
    removeFromWatchlist,
    updateTopCritic,
  };
}
