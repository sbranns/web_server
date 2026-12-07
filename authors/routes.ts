import AuthorsDao from "./dao";

export default function AuthorsRoutes(app) {
  const authors_dao = AuthorsDao();

  const getAuthorById = async (req, res) => {
    try {
      const { aid } = req.params;

      const author = await authors_dao.getAuthorById(`${aid}`);

      res.json(author);
    } catch (error) {
      res.status(500).json({ error: "Failed to retrieve author" });
    }
  };

  app.get("/api/authors/:aid", getAuthorById);
}
