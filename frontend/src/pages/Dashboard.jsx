import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { format } from "date-fns";
import {
  FiCalendar,
  FiStar,
  FiTrendingUp,
  FiArrowRight,
  FiAlertCircle,
  FiUsers,
  FiUser,
  FiBell,
} from "react-icons/fi";
import {
  LuUtensils,
  LuSparkles,
  LuShieldCheck,
  LuFileEdit,
} from "react-icons/lu";
import Layout from "../components/layout/Layout";
import Card from "../components/ui/Card";
import Modal from "../components/ui/Modal";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Loader from "../components/ui/Loader";
import { ratingAPI, notificationAPI } from "../services/api";
import styles from "./Dashboard.module.css";

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalRatings: 0, avgRating: 0 });
  const [loading, setLoading] = useState(true);
  const [latestAnnouncement, setLatestAnnouncement] = useState(null);
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch user's ratings
      try {
        const ratingsResponse = await ratingAPI.getMyRatings();
        if (ratingsResponse.data.success) {
          const ratings = ratingsResponse.data.ratings || [];
          const avg =
            ratings.length > 0
              ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
              : 0;
          setStats({
            totalRatings: ratings.length,
            avgRating: avg,
          });
        }
      } catch (e) {
        console.log("No ratings yet");
      }

      // Fetch latest announcement for popup modal
      try {
        const notifResponse = await notificationAPI.getAll();
        if (
          notifResponse.data.success &&
          Array.isArray(notifResponse.data.data) &&
          notifResponse.data.data.length > 0
        ) {
          const latest = notifResponse.data.data[0];
          setLatestAnnouncement(latest);
          setIsAnnouncementModalOpen(true);
        }
      } catch (err) {
        console.error("Failed to fetch announcements:", err);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  if (loading) {
    return (
      <Layout>
        <Loader fullScreen />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={styles.dashboard}>
        {/* Welcome Section */}
        <section className={styles.welcome}>
          <div className={styles.welcomeContent}>
            <h1 className={styles.greeting}>
              {getGreeting()},{" "}
              <span>{user?.name?.split(" ")[0] || "Student"}!</span>
            </h1>
            <p className={styles.date}>
              <FiCalendar /> {format(new Date(), "EEEE, MMMM d, yyyy")}
            </p>
          </div>
          <div className={styles.welcomeStats}>
            <Card className={styles.statCard}>
              <FiStar className={styles.statIcon} />
              <div>
                <span className={styles.statValue}>{stats.totalRatings}</span>
                <span className={styles.statLabel}>Your Ratings</span>
              </div>
            </Card>
            <Card className={styles.statCard}>
              <FiTrendingUp className={styles.statIcon} />
              <div>
                <span className={styles.statValue}>
                  {stats.avgRating.toFixed(1)}
                </span>
                <span className={styles.statLabel}>Avg Rating</span>
              </div>
            </Card>
          </div>
        </section>

        {/* Issue Departments */}
        <section className={styles.todayMenu}>
          <div className={styles.sectionHeader}>
            <h2>Report an Issue</h2>
            <Link to="/complaints" className={styles.viewAll}>
              View All Complaints <FiArrowRight />
            </Link>
          </div>
          <div className={styles.actionsGrid}>
            <Link to="/complaints" state={{ department: 'mess' }}>
              <Card className={styles.actionCard} hover>
                <LuUtensils className={styles.actionIcon} />
                <h3>Mess Issues</h3>
                <p>Food quality & hygiene</p>
              </Card>
            </Link>
            <Link to="/complaints" state={{ department: 'cleanliness' }}>
              <Card className={styles.actionCard} hover>
                <LuSparkles className={styles.actionIcon} />
                <h3>Cleanliness</h3>
                <p>Washroom & campus</p>
              </Card>
            </Link>
            <Link to="/complaints" state={{ department: 'discipline' }}>
              <Card className={styles.actionCard} hover>
                <LuShieldCheck className={styles.actionIcon} />
                <h3>Discipline</h3>
                <p>Noise & rule violation</p>
              </Card>
            </Link>
            <Link to="/complaints" state={{ department: 'other' }}>
              <Card className={styles.actionCard} hover>
                <LuFileEdit className={styles.actionIcon} />
                <h3>Other Issues</h3>
                <p>General queries & admin</p>
              </Card>
            </Link>
          </div>
        </section>

        {/* Quick Actions */}
        <section className={styles.quickActions}>
          <h2>Quick Actions</h2>
          <div className={styles.actionsGrid}>
            <Link to="/complaints">
              <Card className={styles.actionCard} hover>
                <FiAlertCircle className={styles.actionIcon} />
                <h3>Report Issue</h3>
                <p>Submit issues directly to Reps</p>
              </Card>
            </Link>
            <Link to="/representatives">
              <Card className={styles.actionCard} hover>
                <FiUsers className={styles.actionIcon} />
                <h3>Reps Directory</h3>
                <p>View domain representatives</p>
              </Card>
            </Link>
            <Link to="/weekly-menu">
              <Card className={styles.actionCard} hover>
                <FiCalendar className={styles.actionIcon} />
                <h3>Weekly Menu</h3>
                <p>Plan your meals for the week</p>
              </Card>
            </Link>
            <Link to="/profile">
              <Card className={styles.actionCard} hover>
                <FiUser className={styles.actionIcon} />
                <h3>Profile</h3>
                <p>Manage your account</p>
              </Card>
            </Link>
          </div>
        </section>

        {/* Announcement Modal Popup */}
        {latestAnnouncement && (
          <Modal
            isOpen={isAnnouncementModalOpen}
            onClose={() => setIsAnnouncementModalOpen(false)}
            title="Latest Announcement"
            size="medium"
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 style={{ margin: 0, fontSize: "1.25rem", color: "#1e293b" }}>
                  {latestAnnouncement.title}
                </h3>
                <Badge variant="primary">
                  {latestAnnouncement.type?.toUpperCase() || "ANNOUNCEMENT"}
                </Badge>
              </div>

              <div style={{ fontSize: "0.85rem", color: "#64748b" }}>
                Posted on{" "}
                {latestAnnouncement.created_at
                  ? format(new Date(latestAnnouncement.created_at), "PPP p")
                  : "Recently"}
                {latestAnnouncement.creator?.name && ` by ${latestAnnouncement.creator.name}`}
              </div>

              {latestAnnouncement.image_url && (
                <div
                  style={{
                    width: "100%",
                    maxHeight: "300px",
                    overflow: "hidden",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <img
                    src={latestAnnouncement.image_url}
                    alt="Announcement Attachment"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>
              )}

              <div
                style={{
                  whiteSpace: "pre-wrap",
                  color: "#334155",
                  lineHeight: "1.6",
                  fontSize: "0.95rem",
                }}
              >
                {latestAnnouncement.message}
              </div>

              <div style={{ marginTop: "1rem", display: "flex", justifyContent: "flex-end" }}>
                <Button variant="primary" onClick={() => setIsAnnouncementModalOpen(false)}>
                  Got it
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;
