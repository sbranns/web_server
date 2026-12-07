import FollowsDao from "./dao";

export default function FollowsRoutes(app) {
  const follows_dao = FollowsDao();

  const findFollowersById = async (req, res) => {
    const userId = req.params.uid;
    const followers = await follows_dao.findFollowersById(userId);

    res.json(followers);
  };

  const findFollowingById = async (req, res) => {
    const userId = req.params.uid;
    const following = await follows_dao.findFollowingById(userId);

    res.json(following);
  };

  const createFollow = async (req, res) => {
    const { followingId, followerId } = req.body;

    try {
      const follow = await follows_dao.createFollow(followingId, followerId);

      res.json(follow);
    } catch (error) {
      res.status(400).json({
        message: error.message,
      });
    }
  };

  const deleteFollow = async (req, res) => {
    const { followingId, followerId } = req.body;

    const follow = await follows_dao.deleteFollow(followingId, followerId);

    res.json(follow);
  };

  app.get("/api/users/:uid/followers", findFollowersById);
  app.get("/api/users/:uid/following", findFollowingById);
  app.post("/api/follows", createFollow);
  app.delete("/api/follows", deleteFollow);
}
