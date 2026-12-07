import { v4 as uuidv4 } from "uuid";
import FollowModel from "./model";
import UserModel from "../users/model";

export default function FollowsDao() {
  async function findFollowersById(userId: string) {
    const follows = await FollowModel.find({ followingId: userId });
    const followerIds = follows.map((follow) => follow.followerId);

    return UserModel.find({ _id: { $in: followerIds } });
  }

  async function findFollowingById(userId: string) {
    const follows = await FollowModel.find({ followerId: userId });
    const followingIds = follows.map((follow) => follow.followingId);

    return UserModel.find({ _id: { $in: followingIds } });
  }

  async function createFollow(followingId: string, followerId: string) {
    const existingFollow = await FollowModel.findOne({
      followingId,
      followerId,
    });

    if (existingFollow) {
      return existingFollow;
    }

    if (followingId === followerId) {
      throw new Error("You cannot followq yourself.");
    }

    const newFollow = {
      _id: uuidv4(),
      followingId,
      followerId,
      dateFollowed: new Date().toISOString(),
    };

    return FollowModel.create(newFollow);
  }

  async function deleteFollow(followingId: string, followerId: string) {
    return FollowModel.findOneAndDelete({
      followingId,
      followerId,
    });
  }

  return {
    createFollow,
    findFollowersById,
    findFollowingById,
    deleteFollow,
  };
}
