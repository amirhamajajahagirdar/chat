import Message from "../db/model/messagesSchema.js";
import Conversation from "../db/model/conversationModels.js";

export const sendMessage = async (req, res) => {
  try {
    const { message, image } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    let chats = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] },
    });
    if (!chats) {
      chats = new Conversation({
        participants: [senderId, receiverId],
        messages: [],
      });
      await chats.save();
    }
    const newMessage = new Message({
      senderId: senderId,
      receiverId: receiverId,
      message: message || "",
      image: image || "",
      conversationId: chats._id,
    });
    if (newMessage) {
      chats.messages.push(newMessage._id);
    }
    // socket.io function
    await Promise.all([chats.save(), newMessage.save()]);
    res.status(201).json({ success: true, message: newMessage });
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    const chats = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] },
    }).populate("messages");

    if (!chats) {
      return res.status(200).json({ success: true, messages: [] });
    }

    res.status(200).json({ success: true, messages: chats.messages });
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};