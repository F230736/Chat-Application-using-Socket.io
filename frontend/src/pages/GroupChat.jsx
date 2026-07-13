import { useEffect, useRef, useState } from "react";
import API from "../api";
import socket from "../socket";
import EmojiPicker from "../components/EmojiPicker";
import StickerPicker from "../components/StickerPicker";
import "./Chat.css";

function GroupChat({ group }) {
  const currentUser = localStorage.getItem("userId");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const bottomRef = useRef();
  const inputRef = useRef();

  const loadMessages = async () => {
    if (!group) return;
    try {
      const res = await API.get(`/groups/${group._id}/messages`);
      setMessages(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (!group) return;
    loadMessages();
    socket.emit("join-group", group._id);
    return () => socket.emit("leave-group", group._id);
  }, [group]);

  useEffect(() => {
    const receiveGroup = (msg) => setMessages((prev) => [...prev, msg]);
    socket.on("receive-group", receiveGroup);
    return () => socket.off("receive-group", receiveGroup);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!group || !text.trim()) return;
    socket.emit("group-message", {
      sender: currentUser,
      group: group._id,
      message: text,
    });
    setText("");
    inputRef.current?.focus();
  };

  const handleEmojiSelect = (emoji) => {
    setText((prev) => prev + emoji);
    inputRef.current?.focus();
  };

  const handleStickerSelect = (sticker) => {
    if (!group) return;
    socket.emit("group-message", {
      sender: currentUser,
      group: group._id,
      message: sticker,
    });
  };

  if (!group) {
    return (
      <div className="welcome">
        <div className="emoji">👥</div>
        <h2>Select a Group</h2>
        <p>Choose a group to start chatting</p>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>#{group.name}</h2>
        <small>{group.members?.length || 0} members</small>
      </div>

      <div className="messages">
        {messages.map((msg, index) => {
          const senderId = typeof msg.sender === "object" ? msg.sender._id : msg.sender;
          const isOwn = senderId === currentUser;
          const isSticker = msg.message && msg.message.length <= 2 && 
            /[\u{1F600}-\u{1F9FF}]/u.test(msg.message);

          return (
            <div key={msg._id || index} className={isOwn ? "my-message" : "their-message"}>
              {!isOwn && <strong>{msg.sender?.username || "User"}</strong>}
              {isSticker ? (
                <p style={{ fontSize: '48px', lineHeight: '1.2' }}>{msg.message}</p>
              ) : (
                <p>{msg.message}</p>
              )}
              <small>
                {msg.createdAt
                  ? new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : ""}
              </small>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="chat-input">
        <div className="input-actions">
          <EmojiPicker onEmojiSelect={handleEmojiSelect} />
          <StickerPicker onStickerSelect={handleStickerSelect} />
        </div>
        <input
          ref={inputRef}
          type="text"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

export default GroupChat;