import CommunityBooksDao from "./dao";

export default function CommunityBooksRoutes(app) {
  const communityBooksDao = CommunityBooksDao();

  const findAllCommunityBooks = async (req, res) => {
    const books = await communityBooksDao.findAllCommunityBooks();
    res.json(books);
  };

  const findCommunityBookById = async (req, res) => {
    const { bookId } = req.params;
    const book = await communityBooksDao.findCommunityBookById(bookId);

    if (!book) {
      res.status(404).json({ message: "Book not found" });
      return;
    }

    res.json(book);
  };

  const findCommunityBooksByAuthor = async (req, res) => {
    const { authorId } = req.params;
    const books = await communityBooksDao.findCommunityBooksByAuthor(authorId);

    res.json(books);
  };

  const createCommunityBook = async (req, res) => {
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.sendStatus(401);
      return;
    }

    if (currentUser.role !== "author") {
      res.sendStatus(403);
      return;
    }

    const { title, description, genre, coverImage } = req.body;

    if (!title?.trim() || !description?.trim() || !genre?.trim()) {
      res.status(400).json({
        message: "Title, description, and genre are required.",
      });
      return;
    }

    const newBook = await communityBooksDao.createCommunityBook(
      currentUser._id,
      {
        title: title.trim(),
        description: description.trim(),
        genre: genre.trim(),
        coverImage: coverImage?.trim() || "",
      },
    );

    res.json(newBook);
  };

  const updateCommunityBook = async (req, res) => {
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.sendStatus(401);
      return;
    }

    const { bookId } = req.params;
    const book = await communityBooksDao.findCommunityBookById(bookId);

    if (!book) {
      res.status(404).json({ message: "Book not found" });
      return;
    }

    if (book.authorId !== currentUser._id && currentUser.role !== "admin") {
      res.sendStatus(403);
      return;
    }

    const updatedBook = await communityBooksDao.updateCommunityBook(
      bookId,
      req.body,
    );

    res.json(updatedBook);
  };

  const deleteCommunityBook = async (req, res) => {
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.sendStatus(401);
      return;
    }

    const { bookId } = req.params;
    const book = await communityBooksDao.findCommunityBookById(bookId);

    if (!book) {
      res.status(404).json({ message: "Book not found" });
      return;
    }

    if (book.authorId !== currentUser._id && currentUser.role !== "admin") {
      res.sendStatus(403);
      return;
    }

    await communityBooksDao.deleteCommunityBook(bookId);

    res.sendStatus(200);
  };

  app.get("/api/community-books", findAllCommunityBooks);
  app.get("/api/community-books/:bookId", findCommunityBookById);
  app.get("/api/authors/:authorId/community-books", findCommunityBooksByAuthor);
  app.post("/api/community-books", createCommunityBook);
  app.put("/api/community-books/:bookId", updateCommunityBook);
  app.delete("/api/community-books/:bookId", deleteCommunityBook);
}
