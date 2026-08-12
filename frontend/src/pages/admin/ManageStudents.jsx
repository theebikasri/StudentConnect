import { useState, useEffect } from "react";
import {
  FiSearch,
  FiMail,
  FiCheck,
  FiX,
  FiUserPlus,
  FiTrash2,
  FiRefreshCw,
} from "react-icons/fi";
import AdminLayout from "../../components/layout/AdminLayout";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Input from "../../components/ui/Input";
import Badge from "../../components/ui/Badge";
import Loader from "../../components/ui/Loader";
import { adminAPI } from "../../services/api";
import toast from "react-hot-toast";
import styles from "./ManageStudents.module.css";

const getRoleStyle = (role) => {
  switch (role) {
    case "joint_secretary":
      return {
        bg: "#dbeafe",
        color: "#1e3a8a",
        border: "#93c5fd",
        dot: "#1e3a8a",
      };
    case "secretary":
      return {
        bg: "#eff6ff",
        color: "#1d4ed8",
        border: "#bfdbfe",
        dot: "#2563eb",
      };
    case "mess_rep":
      return {
        bg: "#e0f2fe",
        color: "#0284c7",
        border: "#bae6fd",
        dot: "#0284c7",
      };
    case "cleanliness_rep":
      return {
        bg: "#ccfbf1",
        color: "#0f766e",
        border: "#99f6e4",
        dot: "#0d9488",
      };
    case "discipline_rep":
      return {
        bg: "#e0e7ff",
        color: "#4338ca",
        border: "#c7d2fe",
        dot: "#4f46e5",
      };
    default:
      return {
        bg: "#f8fafc",
        color: "#475569",
        border: "#e2e8f0",
        dot: "#94a3b8",
      };
  }
};

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [addingStudent, setAddingStudent] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: "",
    email: "",
    rollNumber: "",
    hostelName: "",
    roomNumber: "",
    phoneNumber: "",
    password: "",
  });

  useEffect(() => {
    fetchStudents();
  }, [filter]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const params = filter !== "all" ? filter === "verified" : undefined;
      const response = await adminAPI.getAllStudents(params);
      if (response.data.success) {
        setStudents(Array.isArray(response.data.data) ? response.data.data : []);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      toast.error("Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyStudent = async (studentId) => {
    try {
      const response = await adminAPI.verifyStudent(studentId);
      if (response.data.success) {
        toast.success("Student approved successfully! 🎉");
        fetchStudents();
      }
    } catch (error) {
      toast.error("Failed to approve student");
    }
  };

  const handleRejectStudent = async (studentId, studentName) => {
    if (!window.confirm(`Are you sure you want to reject registration for ${studentName}?`)) {
      return;
    }

    try {
      const response = await adminAPI.rejectStudent(studentId);
      if (response.data.success) {
        toast.success("Student registration rejected");
        fetchStudents();
      }
    } catch (error) {
      toast.error("Failed to reject student");
    }
  };

  const handleDeleteStudent = async (studentId, studentName) => {
    if (!window.confirm(`Are you sure you want to delete ${studentName}?`)) {
      return;
    }

    try {
      const response = await adminAPI.deleteStudent(studentId);
      if (response.data.success) {
        toast.success("Student deleted successfully");
        fetchStudents();
      }
    } catch (error) {
      toast.error("Failed to delete student");
    }
  };

  const handleToggleStatus = async (studentId) => {
    try {
      const response = await adminAPI.toggleStudentStatus(studentId);
      if (response.data.success) {
        toast.success(response.data.message);
        fetchStudents();
      }
    } catch (error) {
      toast.error("Failed to update student status");
    }
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    setAddingStudent(true);

    try {
      const response = await adminAPI.addStudent(newStudent);
      if (response.data.success) {
        toast.success("Student added successfully");
        setShowAddModal(false);
        setNewStudent({
          name: "",
          email: "",
          rollNumber: "",
          hostelName: "",
          roomNumber: "",
          phoneNumber: "",
          password: "",
        });
        fetchStudents();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add student");
    } finally {
      setAddingStudent(false);
    }
  };

  const handleAssignRole = async (studentId, newRole) => {
    try {
      const response = await adminAPI.assignRole(studentId, newRole);
      if (response.data.success) {
        toast.success(`Role updated to ${newRole.replace('_', ' ')}`);
        fetchStudents();
      }
    } catch (error) {
      toast.error("Failed to update role");
    }
  };

  const filteredStudents = students.filter(
    (student) =>
      student.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <AdminLayout>
        <Loader fullScreen />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1>Manage Students & Roles</h1>
            <p>Approve, assign representative roles, and manage accounts</p>
          </div>
          <div className={styles.headerActions}>
            <Button icon={FiRefreshCw} variant="ghost" onClick={fetchStudents}>
              Refresh
            </Button>
            <Button icon={FiUserPlus} onClick={() => setShowAddModal(true)}>
              Add Student
            </Button>
          </div>
        </header>

        <div className={styles.controls}>
          <div className={styles.searchBox}>
            <Input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={FiSearch}
            />
          </div>
          <div className={styles.filters}>
            <button
              className={`${styles.filterBtn} ${filter === "all" ? styles.active : ""}`}
              onClick={() => setFilter("all")}
            >
              All ({students.length})
            </button>
            <button
              className={`${styles.filterBtn} ${filter === "unverified" ? styles.active : ""} ${students.filter(s => !s.is_verified).length > 0 ? styles.hasNew : ""}`}
              onClick={() => setFilter("unverified")}
            >
              🔔 Pending Approval ({students.filter(s => !s.is_verified).length})
            </button>
            <button
              className={`${styles.filterBtn} ${filter === "verified" ? styles.active : ""}`}
              onClick={() => setFilter("verified")}
            >
              Approved
            </button>
          </div>
        </div>

        <Card className={styles.tableCard}>
          {filteredStudents.length === 0 ? (
            <div className={styles.emptyState}>
              <p>No students found</p>
            </div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Contact</th>
                  <th>Assigned Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <div className={styles.studentCell}>
                        <div className={styles.avatar}>
                          {student.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className={styles.studentInfo}>
                          <span className={styles.name}>{student.name}</span>
                          <a
                            href={`mailto:${student.email}`}
                            className={styles.email}
                          >
                            <FiMail size={12} /> {student.email}
                          </a>
                        </div>
                      </div>
                    </td>
                    <td>{student.phone_number || "N/A"}</td>
                    <td>
                      <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                        <span
                          style={{
                            width: "8px",
                            height: "8px",
                            borderRadius: "50%",
                            backgroundColor: getRoleStyle(student.role).dot,
                            display: "inline-block",
                            flexShrink: 0,
                          }}
                        />
                        <select
                          value={student.role || "student"}
                          onChange={(e) => handleAssignRole(student.id, e.target.value)}
                          style={{
                            padding: "0.35rem 0.6rem",
                            borderRadius: "6px",
                            border: `1px solid ${getRoleStyle(student.role).border}`,
                            fontSize: "0.825rem",
                            fontWeight: "600",
                            backgroundColor: getRoleStyle(student.role).bg,
                            color: getRoleStyle(student.role).color,
                            cursor: "pointer",
                            outline: "none",
                            transition: "all 0.15s ease",
                          }}
                        >
                          <option value="joint_secretary">Joint Secretary</option>
                          <option value="secretary">Secretary</option>
                          <option value="mess_rep">Mess Rep</option>
                          <option value="cleanliness_rep">Cleanliness Rep</option>
                          <option value="discipline_rep">Discipline Rep</option>
                          <option value="student">Student</option>
                        </select>
                      </div>
                    </td>
                    <td>
                      <div className={styles.statusBadges}>
                        <Badge
                          variant={student.is_verified ? "success" : "warning"}
                        >
                          {student.is_verified ? "Approved" : "⏳ Pending"}
                        </Badge>
                        <Badge
                          variant={student.is_active ? "primary" : "danger"}
                        >
                          {student.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </td>
                    <td>
                      <div className={styles.actions}>
                        {!student.is_verified ? (
                          <>
                            <button
                              className={`${styles.actionBtn} ${styles.approve}`}
                              onClick={() => handleVerifyStudent(student.id)}
                              title="Approve Student"
                            >
                              <FiCheck /> Approve
                            </button>
                            <button
                              className={`${styles.actionBtn} ${styles.danger}`}
                              onClick={() => handleRejectStudent(student.id, student.name)}
                              title="Reject Registration"
                            >
                              <FiX /> Reject
                            </button>
                          </>
                        ) : (
                          <button
                            className={styles.actionBtn}
                            onClick={() => handleToggleStatus(student.id)}
                            title={
                              student.is_active ? "Deactivate Account" : "Activate Account"
                            }
                          >
                            {student.is_active ? <FiX /> : <FiCheck />}
                          </button>
                        )}
                        <button
                          className={`${styles.actionBtn} ${styles.danger}`}
                          onClick={() =>
                            handleDeleteStudent(student.id, student.name)
                          }
                          title="Delete Student"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      {/* Add Student Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Student"
      >
        <form onSubmit={handleAddStudent} className={styles.addForm}>
          <Input
            label="Full Name"
            value={newStudent.name}
            onChange={(e) =>
              setNewStudent({ ...newStudent, name: e.target.value })
            }
            required
          />
          <Input
            label="Email"
            type="email"
            value={newStudent.email}
            onChange={(e) =>
              setNewStudent({ ...newStudent, email: e.target.value })
            }
            required
          />
          <div className={styles.formRow}>
            <Input
              label="Roll Number"
              value={newStudent.rollNumber}
              onChange={(e) =>
                setNewStudent({ ...newStudent, rollNumber: e.target.value })
              }
              required
            />
            <Input
              label="Phone Number"
              value={newStudent.phoneNumber}
              onChange={(e) =>
                setNewStudent({ ...newStudent, phoneNumber: e.target.value })
              }
              required
            />
          </div>
          <div className={styles.formRow}>
            <Input
              label="Hostel Name"
              value={newStudent.hostelName}
              onChange={(e) =>
                setNewStudent({ ...newStudent, hostelName: e.target.value })
              }
              required
            />
            <Input
              label="Room Number"
              value={newStudent.roomNumber}
              onChange={(e) =>
                setNewStudent({ ...newStudent, roomNumber: e.target.value })
              }
              required
            />
          </div>
          <Input
            label="Password"
            type="password"
            value={newStudent.password}
            onChange={(e) =>
              setNewStudent({ ...newStudent, password: e.target.value })
            }
            required
          />
          <div className={styles.modalActions}>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowAddModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={addingStudent}>
              Add Student
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
};

export default ManageStudents;
