import User from "../db/model/userModels.js";
import Conversation from "../db/model/conversationModels.js";

export const searchUsers = async (req, res) => {
  try {
    const { search } = req.query;
    const currentUserId = req.user._id;

    if (!search) {
      return res.status(400).json({ success: false, msg: "Search query is required" });
    }

    const users = await User.find({
      $and: [
        { _id: { $ne: currentUserId } },
        {
          $or: [
            { userName: { $regex: search, $options: "i" } },
            { fullName: { $regex: search, $options: "i" } },
          ],
        },
      ],
    }).select("-password");

    res.status(200).json({ success: true, users });
  } catch (error) {
    console.error("Error searching users:", error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};

export const getCurrentChatters = async (req, res) => {
  try {
    const currentUserId = req.user._id;

    const conversations = await Conversation.find({
      participants: currentUserId,
    }).populate({
      path: "participants",
      select: "-password",
    });

    const chatters = conversations
      .map((convo) => {
        const otherParticipant = convo.participants.find(
          (p) => p._id.toString() !== currentUserId.toString()
        );
        return {
          _id: otherParticipant._id,
          fullName: otherParticipant.fullName,
          userName: otherParticipant.userName,
          profilePicture: otherParticipant.profilePicture,
          updatedAt: convo.updatedAt,
        };
      })
      .filter(Boolean)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    res.status(200).json({ success: true, chatters });
  } catch (error) {
    console.error("Error fetching current chatters:", error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};