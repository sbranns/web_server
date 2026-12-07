import { v4 as uuidv4 } from "uuid";
import ReviewModel from "./model";
import UserModel from "../users/model";

export default function ReviewsDao() {
  function findAllReviews() {
    return ReviewModel.find().sort({ date_posted: -1 });
  }

  function findRecentReviews(limit: number = 8) {
    return ReviewModel.find().sort({ date_posted: -1 }).limit(limit);
  }

  function findReviewsByBookId(
    bookId: string,
    bookType: "open-library" | "community" = "open-library",
  ) {
    return ReviewModel.find({
      book_key: bookId,
      bookType,
    }).sort({ date_posted: -1 });
  }

  function findReviewByUserAndBook(
    userId: string,
    bookId: string,
    bookType: "open-library" | "community",
  ) {
    return ReviewModel.findOne({
      user_id: userId,
      book_key: bookId,
      bookType,
    });
  }

  async function createReview(
    bookId: string,
    userId: string,
    review: string,
    rating: number,
    author: string,
    title: string,
    coverId: number | null,
    bookType: "open-library" | "community" = "open-library",
    coverUrl = "",
  ) {
    const user = await UserModel.findById(userId);

    if (!user) {
      return null;
    }

    const newReview = {
      _id: uuidv4(),
      user_id: userId,
      username: user.username,
      book_key: bookId,
      book_title: title,
      book_cover_id: coverId,
      book_cover_url: coverUrl,
      book_author: author,
      bookType,
      rating,
      review,
      date_posted: new Date().toISOString(),
    };

    return ReviewModel.create(newReview);
  }

  function deleteReview(reviewId: string) {
    return ReviewModel.findByIdAndDelete(reviewId);
  }

  function findReviewById(reviewId: string) {
    return ReviewModel.findById(reviewId);
  }

  return {
    findAllReviews,
    findRecentReviews,
    findReviewsByBookId,
    findReviewByUserAndBook,
    findReviewById,
    createReview,
    deleteReview,
  };
}
