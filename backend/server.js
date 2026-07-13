const User = require("./models/User");
const Message = require("./models/Message");
const express=require("express");

const cors=require("cors");

const dotenv=require("dotenv");

const http=require("http");

const {Server}=require("socket.io");

const connectDB=require("./config/db");

dotenv.config();

connectDB();

const app=express();

const server=http.createServer(app);

const io=new Server(server,{

cors:{

origin:"http://localhost:3000",

methods:["GET","POST"]

}

});

app.use(cors());

app.use(express.json());

app.use("/api/auth",require("./routes/authRoutes"));
app.use(
  "/api/chat",
  require("./routes/chatRoutes")
);
console.log("Registering group routes...");
app.use(
  "/api/groups",
  require("./routes/groupRoutes")
);

const users = {};

io.on("connection", (socket) => {

  console.log("Connected:", socket.id);

  socket.on("user-online", async (userId) => {

    users[userId] = socket.id;

    await User.findByIdAndUpdate(
      userId,
      {
        online: true
      }
    );

    io.emit("online-users", Object.keys(users));

  });

  socket.on("private-message", async (data) => {

    const message = await Message.create({

      sender: data.sender,

      receiver: data.receiver,

      message: data.message

    });

    if (users[data.receiver]) {

      io.to(users[data.receiver]).emit(
        "receive-private",
        message
      );

    }

    socket.emit(
      "receive-private",
      message
    );

  });

  // Join a group room
socket.on("join-group", (groupId) => {
    socket.join(groupId);
    console.log(`Socket joined group ${groupId}`);
});

// Leave group
socket.on("leave-group", (groupId) => {
    socket.leave(groupId);
});

// Send group message
socket.on("group-message", async (data) => {

    const message = await Message.create({
        sender: data.sender,
        group: data.group,
        message: data.message
    });

    const populated = await Message.findById(message._id)
        .populate("sender", "username");

    io.to(data.group).emit(
        "receive-group",
        populated
    );
});

  socket.on("disconnect", async () => {

    let disconnectedUser = null;

    for (let id in users) {

      if (users[id] === socket.id) {

        disconnectedUser = id;

        delete users[id];

      }

    }

    if (disconnectedUser) {

      await User.findByIdAndUpdate(

        disconnectedUser,

        {

          online: false

        }

      );

    }

    io.emit(

      "online-users",

      Object.keys(users)

    );

  });

});

server.listen(process.env.PORT,()=>{

console.log("Server Running on Port 5000");

});