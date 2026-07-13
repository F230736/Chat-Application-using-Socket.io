function GroupList({ groups, setSelectedGroup }) {
  return (
    <div>
      {groups.map((group) => (
        <div
          key={group._id}
          className="user-card"
          onClick={() => setSelectedGroup(group)}
        >
          <h4>#{group.name}</h4>
          <div className="user-status">
            <span style={{ fontSize: 12, opacity: 0.5 }}>
              {group.members?.length || 0} members
            </span>
          </div>
        </div>
      ))}
      {groups.length === 0 && (
        <div style={{ padding: "16px 24px", color: "rgba(255,255,255,0.4)", fontSize: 14 }}>
          No groups yet
        </div>
      )}
    </div>
  );
}

export default GroupList;