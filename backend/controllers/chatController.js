const Message = require("../models/Message");
const User = require("../models/User");

exports.getUsers = async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
};

exports.getPrivateMessages = async (req, res) => {
  const sender = req.user.id;
  const receiver = req.params.id;

  const messages = await Message.find({
    $or: [
      { sender, receiver },
      { sender: receiver, receiver: sender }
    ]
  })
    .sort({ createdAt: 1 })
    .populate("sender", "username")
    .populate("receiver", "username");

  res.json(messages);
};