import { useEffect, useRef, useState } from "react";
import API from "../api";
import socket from "../socket";
import EmojiPicker from "../components/EmojiPicker";
import StickerPicker from "../components/StickerPicker";
import "./Chat.css";

function PrivateChat({ selectedUser }) {
  const currentUser = localStorage.getItem("userId");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const bottomRef = useRef();
  const inputRef = useRef();

  useEffect(() => {
    if (!selectedUser) return;

    const loadMessages = async () => {
      try {
        const res = await API.get(`/chat/private/${selectedUser._id}`);
        setMessages(res.data);
      } catch (err) {
        console.log(err);
      }
    };

    loadMessages();
  }, [selectedUser]);

  useEffect(() => {
    const receiveMessage = (message) => {
      const senderId = typeof message.sender === "object" ? message.sender._id : message.sender;
      
      if (senderId !== currentUser) {
        setMessages((prev) => [...prev, message]);
      }
    };

    socket.on("receive-private", receiveMessage);
    return () => socket.off("receive-private", receiveMessage);
  }, [currentUser]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!text.trim()) return;

    const messageData = {
      sender: currentUser,
      receiver: selectedUser._id,
      message: text,
    };

    socket.emit("private-message", messageData);

    setMessages((prev) => [
      ...prev,
      {
        ...messageData,
        sender: { _id: currentUser },
        createdAt: new Date().toISOString(),
      },
    ]);

    setText("");
    inputRef.current?.focus();
  };

  const handleEmojiSelect = (emoji) => {
    setText((prev) => prev + emoji);
    inputRef.current?.focus();
  };

  const handleStickerSelect = (sticker) => {
    const messageData = {
      sender: currentUser,
      receiver: selectedUser._id,
      message: sticker,
    };

    socket.emit("private-message", messageData);

    setMessages((prev) => [
      ...prev,
      {
        ...messageData,
        sender: { _id: currentUser },
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>{selectedUser.username}</h2>
        <small>
          {selectedUser.online ? "🟢 Online" : "⚪ Offline"}
        </small>
      </div>

      <div className="messages">
        {messages.map((msg, index) => {
          const senderId = typeof msg.sender === "object" ? msg.sender._id : msg.sender;
          const ownMessage = senderId === currentUser;
          const isSticker = msg.message && msg.message.length <= 2 && 
            /[\u{1F600}-\u{1F9FF}]/u.test(msg.message);

          return (
            <div key={msg._id || index} className={ownMessage ? "my-message" : "their-message"}>
              {isSticker ? (
                <p style={{ fontSize: '48px', lineHeight: '1.2' }}>{msg.message}</p>
              ) : (
                <p>{msg.message}</p>
              )}
              <small>
                {new Date(msg.createdAt || Date.now()).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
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

export default PrivateChat;