import { useState, useEffect } from "react";
import {
  FiUsers,
  FiSearch,
  FiCheckCircle,
  FiXCircle,
  FiShield,
  FiUserCheck,
  FiEdit,
} from "react-icons/fi";
import AdminLayout from "../../components/layout/AdminLayout";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Loader from "../../components/ui/Loader";
import Modal from "../../components/ui/Modal";
import toast from "react-hot-toast";
import { adminAPI } from "../../services/api";
import styles from "./ManageStudents.module.css";

const ManageReps = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState("all");
  const [editingRep, setEditingRep] = useState(null);
  const [newRole, setNewRole] = useState("student");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getAllStudents();
      if (response.data.success) {
        setStudents(Array.isArray(response.data.data) ? response.data.data : []);
      }
    } catch (error) {
      console.error("Error fetching representatives:", error);
      toast.error("Failed to load representatives list");
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async () => {
    if (!editingRep) return;
    try {
      setUpdating(true);
      const response = await adminAPI.assignRole(editingRep.id, newRole);
      if (response.data.success) {
        toast.success(`Role updated to ${newRole.replace("_", " ")} successfully!`);
        setEditingRep(null);
        fetchStudents();
      }
    } catch (error) {
      console.error("Error changing role:", error);
      toast.error(error.response?.data?.message || "Failed to update role");
    } finally {
      setUpdating(false);
    }
  };

  // Filter only representatives (or allow viewing all students to assign representative status)
  const representatives = students.filter((s) => {
    const isRepRole = s.role && s.role !== "student";
    const matchesSearch =
      s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.roll_number?.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (selectedRole === "all") return isRepRole && matchesSearch;
    if (selectedRole === "student_pool") return matchesSearch;
    return isRepRole && s.role === selectedRole && matchesSearch;
  });

  const getRoleBadgeVariant = (role) => {
    switch (role) {
      case "secretary": return "primary";
      case "joint_secretary": return "secondary";
      case "mess_rep": return "success";
      case "cleanliness_rep": return "info";
      case "discipline_rep": return "warning";
      default: return "default";
    }
  };

  return (
    <AdminLayout>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <h1>Committee Representatives Management</h1>
            <p>View, assign, and manage campus student representatives</p>
          </div>
        </header>

        {/* Filter Controls */}
        <Card className={styles.filterCard}>
          <div className={styles.filterGroup}>
            <div className={styles.searchBox}>
              <FiSearch className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search representatives by name, email, or roll..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className={styles.roleSelect}
            >
              <option value="all">All Active Representatives</option>
              <option value="secretary">General Secretary</option>
              <option value="joint_secretary">Joint Secretary</option>
              <option value="mess_rep">Mess Representative</option>
              <option value="cleanliness_rep">Cleanliness Representative</option>
              <option value="discipline_rep">Discipline Representative</option>
              <option value="student_pool">All Registered Students Pool</option>
            </select>
          </div>
        </Card>

        {/* Representatives Table */}
        {loading ? (
          <Loader />
        ) : (
          <Card className={styles.tableCard}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Representative</th>
                  <th>Email</th>
                  <th>Roll / Phone</th>
                  <th>Assigned Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {representatives.length > 0 ? (
                  representatives.map((rep) => (
                    <tr key={rep.id}>
                      <td>
                        <strong>{rep.name}</strong>
                      </td>
                      <td>{rep.email}</td>
                      <td>{rep.roll_number || rep.phone_number || "N/A"}</td>
                      <td>
                        <Badge variant={getRoleBadgeVariant(rep.role)}>
                          {rep.role ? rep.role.replace("_", " ").toUpperCase() : "STUDENT"}
                        </Badge>
                      </td>
                      <td>
                        {rep.is_verified ? (
                          <span style={{ color: "#10b981", fontWeight: 600 }}>
                            <FiCheckCircle /> Verified
                          </span>
                        ) : (
                          <span style={{ color: "#f59e0b", fontWeight: 600 }}>
                            Pending
                          </span>
                        )}
                      </td>
                      <td>
                        <Button
                          size="small"
                          variant="outline"
                          icon={FiEdit}
                          onClick={() => {
                            setEditingRep(rep);
                            setNewRole(rep.role || "student");
                          }}
                        >
                          Change Role
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", padding: "2rem" }}>
                      No representatives found for the selected filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
        )}

        {/* Change Role Modal */}
        {editingRep && (
          <Modal
            isOpen={!!editingRep}
            onClose={() => setEditingRep(null)}
            title={`Assign Role for ${editingRep.name}`}
          >
            <div style={{ padding: "1rem 0" }}>
              <p style={{ marginBottom: "1rem" }}>
                Select the new committee role for <strong>{editingRep.name}</strong> ({editingRep.email}):
              </p>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  borderRadius: "8px",
                  border: "1px solid #d1d5db",
                  marginBottom: "1.5rem",
                  fontSize: "1rem",
                }}
              >
                <option value="student">Student (Regular)</option>
                <option value="secretary">General Secretary</option>
                <option value="joint_secretary">Joint Secretary</option>
                <option value="mess_rep">Mess Representative</option>
                <option value="cleanliness_rep">Cleanliness Representative</option>
                <option value="discipline_rep">Discipline Representative</option>
              </select>
              <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-end" }}>
                <Button variant="ghost" onClick={() => setEditingRep(null)}>
                  Cancel
                </Button>
                <Button onClick={handleRoleChange} loading={updating}>
                  Save Role
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </AdminLayout>
  );
};

export default ManageReps;
