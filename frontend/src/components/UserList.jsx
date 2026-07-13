function UserList({ users, onlineUsers, setSelectedUser }) {
  return (
    <div>
      {users.map((user) => (
        <div
          key={user._id}
          className="user-card"
          onClick={() => setSelectedUser(user)}
        >
          <h4>{user.username}</h4>
          <div className="user-status">
            {onlineUsers.includes(user._id) ? (
              <>
                <span className="online-dot" />
                <span style={{ fontSize: 12 }}>Online</span>
              </>
            ) : (
              <>
                <span className="offline-dot" />
                <span style={{ fontSize: 12, opacity: 0.5 }}>Offline</span>
              </>
            )}
          </div>
        </div>
      ))}
      {users.length === 0 && (
        <div style={{ padding: "16px 24px", color: "rgba(255,255,255,0.4)", fontSize: 14 }}>
          No users available
        </div>
      )}
    </div>
  );
}

export default UserList;