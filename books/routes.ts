import BooksDao from "./dao";

export default function BooksRoutes(app) {
  const books_dao = BooksDao();

  const searchBooks = async (req, res) => {
    try {
      const query = req.query.query || "fiction";
      const limit = Number(req.query.limit) || 8;

      console.log("Searching books:", query, limit);

      const books = await books_dao.searchBooks(query, limit);

      console.log("Books retrieved:", books.length);

      res.json(books);
    } catch (error) {
      console.error("Error searching books:", error);

      res.status(500).json({
        error: error instanceof Error ? error.message : String(error),
      });
    }
  };

  const getBookByKey = async (req, res) => {
    try {
      const { bid } = req.params;

      const book = await books_dao.getBookByKey(`/works/${bid}`);

      res.json(book);
    } catch (error) {
      res.status(500).json({ error: "Failed to retrieve book" });
    }
  };

  app.get("/api/books", searchBooks);
  app.get("/api/books/:bid", getBookByKey);
}
