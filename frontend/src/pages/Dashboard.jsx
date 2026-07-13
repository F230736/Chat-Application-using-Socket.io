import { useEffect, useState } from "react";
import API from "../api";
import socket from "../socket";
import UserList from "../components/UserList";
import GroupList from "../components/GroupList";
import CreateGroup from "../components/CreateGroup";
import PrivateChat from "./PrivateChat";
import GroupChat from "./GroupChat";
import "./Dashboard.css";

function Dashboard({ theme, toggleTheme }) {
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const currentUser = localStorage.getItem("userId");
  const username = localStorage.getItem("username");

  const fetchUsers = async () => {
    try {
      const res = await API.get("/chat/users");
      const filtered = res.data.filter(user => user._id !== currentUser);
      setUsers(filtered);
    } catch (err) {
      console.log(err);
    }
  };

  const loadGroups = async () => {
    try {
      const res = await API.get("/groups");
      setGroups(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    const init = async () => {
      await Promise.all([fetchUsers(), loadGroups()]);
      setLoading(false);
    };
    init();

    socket.connect();
    socket.emit("user-online", currentUser);

    socket.on("online-users", (users) => {
      setOnlineUsers(users);
    });

    return () => {
      socket.off("online-users");
    };
  }, []);

  const logout = () => {
    socket.disconnect();
    localStorage.clear();
    window.location = "/login";
  };

  if (loading) {
    return (
      <div style={{ 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center", 
        height: "100vh",
        background: "var(--bg-primary)",
        color: "var(--text-primary)"
      }}>
        <div style={{ fontSize: "18px" }}>Loading...</div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>💬 {username}</h2>
          <div className="header-actions">
            {/* Theme toggle is now in the sidebar */}
            <button 
              className="dark-toggle-btn" 
              onClick={toggleTheme}
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <button onClick={logout}>Logout</button>
          </div>
        </div>

        <div className="sidebar-scroll">
          <div className="sidebar-section-title">Direct Messages</div>
          <UserList
            users={users}
            onlineUsers={onlineUsers}
            setSelectedUser={(user) => {
              setSelectedUser(user);
              setSelectedGroup(null);
            }}
          />

          <div className="sidebar-section-title" style={{ marginTop: 8 }}>Groups</div>
          <GroupList
            groups={groups}
            setSelectedGroup={(group) => {
              setSelectedGroup(group);
              setSelectedUser(null);
            }}
          />
        </div>

        <div className="create-group-wrapper">
          <CreateGroup refreshGroups={loadGroups} />
        </div>
      </div>

      <div className="chat-area">
        {selectedGroup ? (
          <GroupChat group={selectedGroup} />
        ) : selectedUser ? (
          <PrivateChat selectedUser={selectedUser} />
        ) : (
          <div className="welcome">
            <div className="emoji">💬</div>
            <h2>Welcome to Chat App</h2>
            <p>Select a user or group to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;