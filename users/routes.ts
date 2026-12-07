import UsersDao from "./dao";

export default function UsersRoutes(app) {
  const users_dao = UsersDao();

  const findUserByUsername = async (req, res) => {
    const { username } = req.params;
    const user = await users_dao.findUserByUsername(username);
    res.json(user);
  };

  const findUserById = async (req, res) => {
    const { uid } = req.params;
    const user = await users_dao.findUserById(uid);
    res.json(user);
  };

  const findUserReviews = async (req, res) => {
    const userId = req.params.uid;
    const limit = req.query.limit ? Number(req.query.limit) : undefined;

    const reviews = await users_dao.findUserReviews(userId, limit);
    res.json(reviews);
  };

  const findUserFavorites = async (req, res) => {
    const userId = req.params.uid;
    const limit = req.query.limit ? Number(req.query.limit) : undefined;

    const favorites = await users_dao.findUserFavorites(userId, limit);
    res.json(favorites);
  };

  const signup = async (req, res) => {
    const user = await users_dao.findUserByUsername(req.body.username);

    if (user) {
      res.status(400).json({ message: "Username already in use" });
      return;
    }

    const currentUser = await users_dao.createUser(req.body);

    req.session["currentUser"] = currentUser;
    res.json(currentUser);
  };

  const signin = async (req, res) => {
    const user = await users_dao.findUserByCredentials(
      req.body.username,
      req.body.password,
    );

    if (!user) {
      res.status(401).json({ message: "Invalid username or password" });
      return;
    }

    req.session["currentUser"] = user;
    res.json(user);
  };

  const logout = (req, res) => {
    req.session.destroy((error) => {
      if (error) {
        return res.status(500).json({ message: "Logout failed" });
      }

      res.sendStatus(200);
    });
  };

  const profile = (req, res) => {
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.sendStatus(401);
      return;
    }

    res.json(currentUser);
  };

  const updateProfile = async (req, res) => {
    const userId = req.params.uid;
    const loggedInUser = req.session["currentUser"];

    if (!loggedInUser) {
      res.sendStatus(401);
      return;
    }

    const loggedInUserId = String(loggedInUser._id);

    if (loggedInUserId !== userId && loggedInUser.role !== "admin") {
      res.status(403).json({ message: "Not authorized to edit this profile" });
      return;
    }

    const updatedUser = await users_dao.updateUser(userId, req.body);

    if (!updatedUser) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    if (loggedInUserId === userId) {
      req.session["currentUser"] = updatedUser;
    }

    res.json(updatedUser);
  };

  const addFavorite = async (req, res) => {
    const userId = req.params.uid;
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.sendStatus(401);
      return;
    }

    if (currentUser._id !== userId) {
      res.sendStatus(403);
      return;
    }

    const favorite = await users_dao.addFavorite(userId, req.body);
    res.json(favorite);
  };

  const deleteFavorite = async (req, res) => {
    const userId = req.params.uid;
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.sendStatus(401);
      return;
    }

    if (currentUser._id !== userId) {
      res.sendStatus(403);
      return;
    }

    const { bookKey, bookType } = req.body;

    await users_dao.deleteFavorite(
      userId,
      bookKey,
      bookType === "community" ? "community" : "open-library",
    );

    res.sendStatus(200);
  };

  const findAllUsers = async (req, res) => {
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.sendStatus(401);
      return;
    }

    if (currentUser.role !== "admin") {
      res.sendStatus(403);
      return;
    }

    const users = await users_dao.findAllUsers();
    res.json(users);
  };

  const addToWatchlist = async (req, res) => {
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.sendStatus(401);
      return;
    }

    if (currentUser.role !== "admin") {
      res.sendStatus(403);
      return;
    }

    const userId = req.params.uid;

    if (userId === currentUser._id) {
      res
        .status(400)
        .json({ message: "You cannot add yourself to your watchlist" });
      return;
    }

    const admin = await users_dao.addToWatchlist(currentUser._id, userId);

    if (!admin) {
      res.sendStatus(404);
      return;
    }

    req.session["currentUser"] = admin;

    res.json(admin.watchlist);
  };

  const removeFromWatchlist = async (req, res) => {
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.sendStatus(401);
      return;
    }

    if (currentUser.role !== "admin") {
      res.sendStatus(403);
      return;
    }

    const admin = await users_dao.removeFromWatchlist(
      currentUser._id,
      req.params.uid,
    );

    if (!admin) {
      res.sendStatus(404);
      return;
    }

    req.session["currentUser"] = admin;

    res.json(admin.watchlist);
  };

  const updateTopCritic = async (req, res) => {
    const currentUser = req.session["currentUser"];

    if (!currentUser) {
      res.sendStatus(401);
      return;
    }

    if (currentUser.role !== "admin") {
      res.sendStatus(403);
      return;
    }

    const { isTopCritic } = req.body;

    if (typeof isTopCritic !== "boolean") {
      res.sendStatus(400);
      return;
    }

    const user = await users_dao.updateTopCritic(req.params.uid, isTopCritic);

    if (!user) {
      res.sendStatus(404);
      return;
    }

    res.json({ isTopCritic: user.isTopCritic });
  };

  app.get("/api/users", findAllUsers);
  app.get("/api/users/profile", profile);
  app.put("/api/users/profile/:uid", updateProfile);
  app.get("/api/users/username/:username", findUserByUsername);
  app.get("/api/users/:uid", findUserById);
  app.get("/api/users/:uid/reviews", findUserReviews);
  app.get("/api/users/:uid/favorites", findUserFavorites);
  app.post("/api/users/register", signup);
  app.post("/api/users/login", signin);
  app.post("/api/users/logout", logout);
  app.post("/api/users/:uid/favorites", addFavorite);
  app.delete("/api/users/:uid/favorites", deleteFavorite);
  app.post("/api/users/:uid/watchlist", addToWatchlist);
  app.delete("/api/users/:uid/watchlist", removeFromWatchlist);
  app.put("/api/users/:uid/top-critic", updateTopCritic);
}
