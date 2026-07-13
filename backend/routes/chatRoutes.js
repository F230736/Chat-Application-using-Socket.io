const router = require("express").Router();

const auth = require("../middleware/auth");

const {
  getUsers,
  getPrivateMessages
} = require("../controllers/chatController");

router.get("/users", auth, getUsers);

router.get(
  "/private/:id",
  auth,
  getPrivateMessages
);

module.exports = router;