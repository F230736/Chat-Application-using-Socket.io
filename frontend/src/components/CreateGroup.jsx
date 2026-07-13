import { useEffect, useState } from "react";
import API from "../api";

function CreateGroup({ refreshGroups }) {
  const [users, setUsers] = useState([]);
  const [name, setName] = useState("");
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await API.get("/chat/users");
      setUsers(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const toggleMember = (id) => {
    setMembers(members.includes(id) ? members.filter((m) => m !== id) : [...members, id]);
  };

  const createGroup = async () => {
    if (!name.trim()) {
      alert("Please enter a group name");
      return;
    }
    if (members.length === 0) {
      alert("Please select at least one member");
      return;
    }

    setLoading(true);
    try {
      await API.post("/groups", { name, members });
      setName("");
      setMembers([]);
      refreshGroups();
      alert("Group created successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create group");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h3>Create New Group</h3>
      <input
        placeholder="Enter group name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <div style={{ maxHeight: 120, overflowY: "auto", marginBottom: 8 }}>
        {users.map((user) => (
          <div key={user._id} className="member-checkbox">
            <input
              type="checkbox"
              checked={members.includes(user._id)}
              onChange={() => toggleMember(user._id)}
            />
            <span>{user.username}</span>
          </div>
        ))}
      </div>
      <button onClick={createGroup} disabled={loading}>
        {loading ? "Creating..." : "Create Group"}
      </button>
    </div>
  );
}

export default CreateGroup;