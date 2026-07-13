const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");

const {
  createGroup,
  getGroups,
  getMessages,
} = require("../controllers/groupController");

router.post("/", auth, createGroup);

router.get("/", auth, getGroups);

router.get("/:id/messages", auth, getMessages);

module.exports = router;