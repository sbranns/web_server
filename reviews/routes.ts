import ReviewsDao from "./dao";

export default function ReviewsRoutes(app) {
  const reviews_dao = ReviewsDao();

  const findAllReviews = async (req, res) => {
    const reviews = await reviews_dao.findAllReviews();
    res.json(reviews);
  };

  const findRecentReviews = async (req, res) => {
    const limit = Number(req.query.limit) || 8;
    const reviews = await reviews_dao.findRecentReviews(limit);
    res.json(reviews);
  };

  const findReviewsByBookId = async (req, res) => {
    const { bid } = req.params;
    const bookType =
      req.query.bookType === "community" ? "community" : "open-library";

    const bookKey = bookType === "community" ? bid : `/works/${bid}`;

    const reviews = await reviews_dao.findReviewsByBookId(bookKey, bookType);

    res.json(reviews);
  };

  const submitReview = async (req, res) => {
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.sendStatus(401);
      return;
    }

    const { bid, review, rating, author, title, coverId, coverUrl, bookType } =
      req.body;

    const type = bookType === "community" ? "community" : "open-library";
    const bookKey = type === "community" ? bid : `/works/${bid}`;

    if (!bid || !title || !review?.trim() || !rating) {
      res.status(400).json({
        message: "Missing required review information.",
      });
      return;
    }

    const existingReview = await reviews_dao.findReviewByUserAndBook(
      currentUser._id,
      bookKey,
      type,
    );

    if (existingReview) {
      res.status(400).json({
        message: "You have already reviewed this book.",
      });
      return;
    }

    const newReview = await reviews_dao.createReview(
      bookKey,
      currentUser._id,
      review.trim(),
      rating,
      author,
      title,
      coverId ?? null,
      type,
      coverUrl || "",
    );

    if (!newReview) {
      res.status(404).json({ message: "User not found." });
      return;
    }

    res.json(newReview);
  };

  const deleteReview = async (req, res) => {
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.sendStatus(401);
      return;
    }

    const { rid } = req.params;
    const review = await reviews_dao.findReviewById(rid);

    if (!review) {
      res.status(404).json({ message: "Review not found." });
      return;
    }

    if (review.user_id !== currentUser._id && currentUser.role !== "admin") {
      res.sendStatus(403);
      return;
    }

    await reviews_dao.deleteReview(rid);
    res.sendStatus(200);
  };

  app.get("/api/reviews", findAllReviews);
  app.get("/api/reviews/recent", findRecentReviews);
  app.get("/api/reviews/book/:bid", findReviewsByBookId);
  app.post("/api/reviews", submitReview);
  app.delete("/api/reviews/:rid", deleteReview);
}
