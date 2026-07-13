const Group = require("../models/Group");
const Message = require("../models/Message");

exports.createGroup = async (req, res) => {

    try {

        const group = await Group.create(req.body);

        res.json(group);

    } catch (err) {

        res.status(500).json({
            message: err.message
        });

    }

};

exports.getGroups = async (req, res) => {

    const groups = await Group.find()
        .populate("members", "username");

    res.json(groups);

};

exports.getMessages = async (req, res) => {

    const messages = await Message.find({
        group: req.params.id
    })
        .populate("sender", "username")
        .sort({
            createdAt: 1
        });

    res.json(messages);

};