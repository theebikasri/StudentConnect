import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import {
  FiUsers,
  FiUserCheck,
  FiAlertCircle,
  FiClock,
  FiCheckCircle,
  FiStar,
  FiBell,
  FiPlus,
  FiMessageSquare,
  FiShield,
  FiArrowRight,
} from "react-icons/fi";
import AdminLayout from "../../components/layout/AdminLayout";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Loader from "../../components/ui/Loader";
import Badge from "../../components/ui/Badge";
import { adminAPI } from "../../services/api";
import styles from "./AdminDashboard.module.css";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    verifiedStudents: 0,
    totalRepresentatives: 0,
    pendingConcerns: 0,
    inProgressConcerns: 0,
    resolvedConcerns: 0,
    recentConcerns: [],
    recentFeedback: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await adminAPI.getDashboardStats();
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      label: "Total Students",
      value: stats.totalStudents,
      subValue: `${stats.verifiedStudents} verified`,
      icon: FiUsers,
      color: "#3b82f6",
    },
    {
      label: "TOTAL REPRESENTATIVES",
      value: stats.totalRepresentatives,
      subValue: "Active Representatives",
      icon: FiUserCheck,
      color: "#8b5cf6",
    },
    {
      label: "Pending Concerns",
      value: stats.pendingConcerns,
      subValue: "Needs Attention",
      icon: FiAlertCircle,
      color: "#ef4444",
    },
    {
      label: "In Progress",
      value: stats.inProgressConcerns,
      subValue: "Active Resolution",
      icon: FiClock,
      color: "#f59e0b",
    },
    {
      label: "Resolved Concerns",
      value: stats.resolvedConcerns,
      subValue: "Successfully Solved",
      icon: FiCheckCircle,
      color: "#10b981",
    },
  ];

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case "pending": return "warning";
      case "in_progress":
      case "in-progress":
      case "acknowledged": return "info";
      case "resolved":
      case "closed": return "success";
      default: return "default";
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <Loader fullScreen />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className={styles.dashboard}>
        <header className={styles.header}>
          <div>
            <h1>Committee Administration Dashboard</h1>
            <p className={styles.date}>
              {format(new Date(), "EEEE, MMMM d, yyyy")}
            </p>
          </div>
          <Link to="/admin/notifications">
            <Button icon={FiBell}>Broadcast Announcement</Button>
          </Link>
        </header>

        {/* Stats Grid */}
        <div className={styles.statsGrid}>
          {statCards.map((stat, index) => (
            <Card key={index} className={styles.statCard}>
              <div
                className={styles.statIcon}
                style={{
                  backgroundColor: `${stat.color}15`,
                  color: stat.color,
                }}
              >
                <stat.icon />
              </div>
              <div className={styles.statInfo}>
                <span className={styles.statValue}>{stat.value}</span>
                <span className={styles.statLabel}>{stat.label}</span>
                {stat.subValue && (
                  <span className={styles.statSubValue}>{stat.subValue}</span>
                )}
              </div>
            </Card>
          ))}
        </div>

        {/* Quick Committee Actions */}
        <section className={styles.section}>
          <h2>Committee Quick Actions</h2>
          <div className={styles.actionsGrid}>
            <Link to="/admin/students">
              <Card className={styles.actionCard} hover>
                <FiUsers className={styles.actionIcon} />
                <h3>Manage Students</h3>
                <p>Verify and manage student access</p>
              </Card>
            </Link>
            <Link to="/admin/representatives">
              <Card className={styles.actionCard} hover>
                <FiUserCheck className={styles.actionIcon} />
                <h3>Manage Representatives</h3>
                <p>View & assign committee roles</p>
              </Card>
            </Link>
            <Link to="/admin/complaints">
              <Card className={styles.actionCard} hover>
                <FiAlertCircle className={styles.actionIcon} />
                <h3>Monitor Concerns</h3>
                <p>Review & assign student concerns</p>
              </Card>
            </Link>
            <Link to="/admin/notifications">
              <Card className={styles.actionCard} hover>
                <FiBell className={styles.actionIcon} />
                <h3>Announcements</h3>
                <p>Send notices to campus community</p>
              </Card>
            </Link>
          </div>
        </section>

        {/* Recent Concerns */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>Recent Concerns & Issues</h2>
            <Link to="/admin/complaints" className={styles.viewAll}>
              View All Concerns →
            </Link>
          </div>
          <Card className={styles.tableCard}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Title / Concern</th>
                  <th>Category</th>
                  <th>Submitted By</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentConcerns && stats.recentConcerns.length > 0 ? (
                  stats.recentConcerns.map((concern) => (
                    <tr key={concern.id}>
                      <td>
                        <strong>{concern.title}</strong>
                      </td>
                      <td>{concern.category || concern.department || "General"}</td>
                      <td>
                        {concern.is_anonymous
                          ? "Anonymous"
                          : concern.students?.name || "Student"}
                      </td>
                      <td>
                        <Badge variant={getStatusBadgeVariant(concern.status)}>
                          {concern.status?.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className={styles.time}>
                        {concern.created_at
                          ? format(new Date(concern.created_at), "MMM d, h:mm a")
                          : "N/A"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", color: "#6b7280" }}>
                      No recent concerns logged.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
        </section>

        {/* Recent Feedback & Reports */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>Recent Feedback & Reports</h2>
            <Link to="/admin/ratings" className={styles.viewAll}>
              View All Feedback →
            </Link>
          </div>
          <Card className={styles.tableCard}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Rating</th>
                  <th>Student</th>
                  <th>Feedback Comment</th>
                  <th>Category / Service</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentFeedback && stats.recentFeedback.length > 0 ? (
                  stats.recentFeedback.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <span className={styles.ratingBadge}>
                          ⭐ {item.rating}/5
                        </span>
                      </td>
                      <td>{item.students?.name || "Student"}</td>
                      <td>{item.comment || "No comment provided."}</td>
                      <td className={styles.mealType}>{item.meal_type || "General Service"}</td>
                      <td className={styles.time}>
                        {item.created_at
                          ? format(new Date(item.created_at), "MMM d")
                          : "N/A"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", color: "#6b7280" }}>
                      No recent feedback recorded.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
        </section>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
