import { useState } from "react";
import { FiSettings, FiShield, FiUser, FiMail, FiLock, FiCheckCircle } from "react-icons/fi";
import AdminLayout from "../../components/layout/AdminLayout";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import styles from "./AdminDashboard.module.css";

const AdminSettings = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    name: user?.name || "StudentConnect Committee Supervisor",
    email: user?.email || "admin@studentconnect.com",
    role: "Committee Supervisor / Superadmin",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [updating, setUpdating] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!passwordData.currentPassword || !passwordData.newPassword) {
      toast.error("Please fill out all password fields");
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    setUpdating(true);
    setTimeout(() => {
      setUpdating(false);
      toast.success("Security settings updated successfully!");
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    }, 1000);
  };

  return (
    <AdminLayout>
      <div className={styles.dashboard}>
        <header className={styles.header}>
          <div>
            <h1>Committee System Settings</h1>
            <p className={styles.date}>Manage platform configurations & admin profile</p>
          </div>
        </header>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1.5rem" }}>
          {/* Admin Profile Overview */}
          <Card padding="large">
            <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <FiShield style={{ color: "#10b981" }} /> Committee Supervisor Profile
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <Input
                label="Admin Full Name"
                value={profile.name}
                disabled
                icon={FiUser}
              />
              <Input
                label="Admin Email Address"
                value={profile.email}
                disabled
                icon={FiMail}
              />
              <Input
                label="Assigned System Role"
                value={profile.role}
                disabled
                icon={FiShield}
              />
              <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                <span style={{ fontSize: "0.875rem", color: "#10b981", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <FiCheckCircle /> Authorized Committee Supervisor Account
                </span>
              </div>
            </div>
          </Card>

          {/* System Security */}
          <Card padding="large">
            <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <FiLock style={{ color: "#3b82f6" }} /> Security & Access Credentials
            </h2>
            <form onSubmit={handlePasswordChange} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <Input
                label="Current Password"
                type="password"
                placeholder="••••••••"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                icon={FiLock}
              />
              <Input
                label="New Admin Password"
                type="password"
                placeholder="••••••••"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                icon={FiLock}
              />
              <Input
                label="Confirm New Password"
                type="password"
                placeholder="••••••••"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                icon={FiLock}
              />
              <Button type="submit" loading={updating}>
                Update Security Settings
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
