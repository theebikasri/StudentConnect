import { useState, useEffect } from "react";
import { format } from "date-fns";
import {
  FiCheck,
  FiClock,
  FiLoader,
  FiRefreshCw,
  FiMessageSquare,
  FiLock,
  FiFilter,
  FiShield,
  FiPlus,
  FiImage,
  FiX,
  FiAlertCircle,
  FiCheckCircle,
  FiTrash2,
} from "react-icons/fi";
import Layout from "../../components/layout/Layout";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Loader from "../../components/ui/Loader";
import Modal from "../../components/ui/Modal";
import Textarea from "../../components/ui/Textarea";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import EmptyState from "../../components/ui/EmptyState";
import { repAPI, complaintAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import styles from "./RepDashboard.module.css";

const roleTitleMap = {
  mess_rep: "Mess Representative",
  cleanliness_rep: "Cleanliness Representative",
  discipline_rep: "Discipline Representative",
  secretary: "Secretary",
  joint_secretary: "Joint Secretary",
};

const RepDashboard = () => {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("issues"); // 'issues' | 'approval'

  // Update Issue Modal State
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [response, setResponse] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [updating, setUpdating] = useState(false);
  const [replies, setReplies] = useState([]);
  const [loadingReplies, setLoadingReplies] = useState(false);

  // Announcement Modal & Secretary State
  const [isAnnounceModalOpen, setIsAnnounceModalOpen] = useState(false);
  const [announceTitle, setAnnounceTitle] = useState("");
  const [announceMessage, setAnnounceMessage] = useState("");
  const [announceType, setAnnounceType] = useState("info");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
  const [submittingAnnounce, setSubmittingAnnounce] = useState(false);
  const [pendingAnnouncements, setPendingAnnouncements] = useState([]);
  const [loadingPending, setLoadingPending] = useState(false);

  const isSecretary = ["secretary", "joint_secretary", "admin"].includes(user?.role);

  useEffect(() => {
    fetchIssues();
    if (isSecretary) {
      fetchPendingAnnouncements();
    }
  }, [user]);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const res = await repAPI.getIssues(user?.role);
      if (res.data.success) {
        setIssues(res.data.data || []);
      }
    } catch (error) {
      toast.error("Failed to load department issues");
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingAnnouncements = async () => {
    if (!isSecretary) return;
    try {
      setLoadingPending(true);
      const res = await repAPI.getPendingAnnouncements();
      if (res.data.success) {
        setPendingAnnouncements(res.data.data || []);
      }
    } catch (err) {
      console.error("Error fetching pending announcements:", err);
    } finally {
      setLoadingPending(false);
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Invalid image format. Allowed: JPG, JPEG, PNG, WEBP.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file size exceeds 5MB limit.");
      e.target.value = "";
      return;
    }

    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImagePreviewUrl(null);
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    if (!announceTitle.trim() || !announceMessage.trim()) {
      toast.error("Title and Message are required");
      return;
    }

    try {
      setSubmittingAnnounce(true);
      const formData = new FormData();
      formData.append("title", announceTitle.trim());
      formData.append("message", announceMessage.trim());
      formData.append("type", announceType);
      if (imageFile) {
        formData.append("image", imageFile);
      }

      const res = await repAPI.createAnnouncement(formData);
      if (res.data.success) {
        toast.success(res.data.message || "Announcement submitted!");
        setAnnounceTitle("");
        setAnnounceMessage("");
        setAnnounceType("info");
        handleRemoveImage();
        setIsAnnounceModalOpen(false);
        if (isSecretary) {
          fetchPendingAnnouncements();
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit announcement");
    } finally {
      setSubmittingAnnounce(false);
    }
  };

  const handleReviewAnnouncement = async (notificationId, action) => {
    try {
      const res = await repAPI.reviewAnnouncement(notificationId, action);
      if (res.data.success) {
        toast.success(res.data.message);
        fetchPendingAnnouncements();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to review announcement");
    }
  };

  const handleUpdateStatus = async () => {
    if (!newStatus) {
      toast.error("Please select a status");
      return;
    }

    try {
      setUpdating(true);
      const res = await repAPI.updateIssueStatus(selectedIssue.id, {
        status: newStatus,
        admin_response: response || null,
      });

      if (res.data.success) {
        toast.success("Issue updated successfully");
        setIsModalOpen(false);
        setSelectedIssue(null);
        setResponse("");
        setNewStatus("");
        fetchIssues();
      }
    } catch (error) {
      toast.error("Failed to update issue");
    } finally {
      setUpdating(false);
    }
  };

  const fetchReplies = async (complaintId) => {
    try {
      setLoadingReplies(true);
      const res = await complaintAPI.getReplies(complaintId);
      if (res.data.success) {
        setReplies(res.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching replies:", error);
    } finally {
      setLoadingReplies(false);
    }
  };

  const openModal = (issue) => {
    setSelectedIssue(issue);
    setNewStatus(issue.status);
    setResponse("");
    setIsModalOpen(true);
    fetchReplies(issue.id);
  };

  const formatDate = (dateStr, formatPattern = "MMM d, yyyy 'at' h:mm a") => {
    if (!dateStr) return "Recently";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return "Recently";
      return format(d, formatPattern);
    } catch (e) {
      return "Recently";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "resolved": return <FiCheck />;
      case "in-progress": return <FiLoader />;
      default: return <FiClock />;
    }
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case "resolved": return "success";
      case "in-progress": return "warning";
      case "rejected": return "danger";
      default: return "default";
    }
  };

  const filteredIssues = issues.filter((issue) => {
    if (filter === "all") return true;
    return issue.status === filter;
  });

  if (loading) {
    return (
      <Layout>
        <Loader fullScreen />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1>
              <FiShield style={{ color: "#10b981", verticalAlign: "middle", marginRight: "6px" }} /> {roleTitleMap[user?.role] || "Representative Portal"}
            </h1>
            <p>Manage reports & publish official announcements</p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <Button icon={FiPlus} onClick={() => setIsAnnounceModalOpen(true)}>
              Create Announcement
            </Button>
            <Button
              icon={FiRefreshCw}
              variant="ghost"
              onClick={() => {
                fetchIssues();
                if (isSecretary) fetchPendingAnnouncements();
              }}
            >
              Refresh
            </Button>
          </div>
        </header>

        {/* Tab Navigation */}
        <div
          style={{
            display: "flex",
            gap: "1rem",
            borderBottom: "2px solid #e2e8f0",
            marginBottom: "1.5rem",
          }}
        >
          <button
            onClick={() => setActiveTab("issues")}
            style={{
              padding: "0.75rem 1.25rem",
              border: "none",
              borderBottom:
                activeTab === "issues"
                  ? "3px solid #10b981"
                  : "3px solid transparent",
              background: "none",
              fontWeight: "600",
              fontSize: "0.95rem",
              color: activeTab === "issues" ? "#10b981" : "#64748b",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <FiMessageSquare style={{ color: activeTab === "issues" ? "#10b981" : "#64748b" }} /> Department Reports ({issues.length})
          </button>
          {isSecretary && (
            <button
              onClick={() => setActiveTab("approval")}
              style={{
                padding: "0.75rem 1.25rem",
                border: "none",
                borderBottom:
                  activeTab === "approval"
                    ? "3px solid #10b981"
                    : "3px solid transparent",
                background: "none",
                fontWeight: "600",
                fontSize: "0.95rem",
                color: activeTab === "approval" ? "#10b981" : "#64748b",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <FiShield style={{ color: activeTab === "approval" ? "#10b981" : "#64748b" }} /> Secretary Approval Queue
              {pendingAnnouncements.length > 0 && (
                <Badge variant="danger">{pendingAnnouncements.length} Pending</Badge>
              )}
            </button>
          )}
        </div>

        {activeTab === "issues" ? (
          <>
            {/* Status Filters */}
            <div className={styles.filterBar}>
              {["all", "pending", "in-progress", "resolved"].map((f) => (
                <button
                  key={f}
                  className={`${styles.filterBtn} ${filter === f ? styles.active : ""}`}
                  onClick={() => setFilter(f)}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1).replace("-", " ")} (
                  {f === "all"
                    ? issues.length
                    : issues.filter((i) => i.status === f).length}
                  )
                </button>
              ))}
            </div>

            {/* Issues List */}
            {filteredIssues.length === 0 ? (
              <EmptyState
                icon={FiMessageSquare}
                title="No issues found"
                description="There are currently no reports filed in this category."
              />
            ) : (
              <div className={styles.issuesList}>
                {filteredIssues.map((issue) => {
                  const isAnon = issue.is_anonymous === true || issue.is_anonymous === 'true';
                  const displayName = isAnon ? "Anonymous" : (issue.students?.name || "Student");

                  return (
                    <Card key={issue.id} className={styles.issueCard}>
                      <div className={styles.cardHeader}>
                        <div className={styles.studentInfo}>
                          <div
                            className={`${styles.avatar} ${isAnon ? styles.anonAvatar : ""}`}
                          >
                            {isAnon ? <FiLock /> : displayName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className={styles.studentName}>
                              {isAnon ? "🔒 Anonymous" : displayName}
                            </span>
                          </div>
                        </div>
                        <Badge variant={getStatusVariant(issue.status)}>
                          {getStatusIcon(issue.status)}
                          <span style={{ marginLeft: "0.25rem" }}>
                            {issue.status.replace("-", " ")}
                          </span>
                        </Badge>
                      </div>

                      <div className={styles.cardBody}>
                        <div className={styles.departmentBadge}>
                          Department: <strong>{(issue.department || issue.category || "General").toUpperCase()}</strong>
                        </div>
                        <h3 className={styles.subject}>{issue.subject}</h3>
                        <p className={styles.description}>{issue.description}</p>

                        {issue.admin_response && (
                          <div className={styles.responseBox}>
                            <strong>Representative Response:</strong>
                            <p>{issue.admin_response}</p>
                          </div>
                        )}
                      </div>

                      <div className={styles.cardFooter}>
                        <span className={styles.date}>
                          {formatDate(issue.created_at)}
                        </span>
                        <Button
                          size="sm"
                          variant={issue.status === "resolved" ? "ghost" : "primary"}
                          onClick={() => openModal(issue)}
                        >
                          {issue.status === "resolved" ? "View" : "Respond / Update"}
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          /* Secretary Approval Tab */
          <div>
            {loadingPending ? (
              <Loader />
            ) : pendingAnnouncements.length === 0 ? (
              <EmptyState
                icon={FiCheckCircle}
                title="No Pending Announcements"
                description="All representative announcements have been reviewed and processed."
              />
            ) : (
              <div className={styles.issuesList}>
                {pendingAnnouncements.map((announcement) => (
                  <Card
                    key={announcement.id}
                    className={styles.issueCard}
                    style={{ borderLeft: "4px solid #f59e0b" }}
                  >
                    <div className={styles.cardHeader}>
                      <div>
                        <span
                          style={{
                            fontSize: "0.85rem",
                            color: "#64748b",
                            fontWeight: "500",
                          }}
                        >
                          Posted by:{" "}
                          <strong>{announcement.creator?.name || "Representative"}</strong>{" "}
                          ({roleTitleMap[announcement.creator?.role] || announcement.creator?.role || "Rep"})
                        </span>
                      </div>
                      <Badge variant="warning">⏳ Pending Approval</Badge>
                    </div>

                    <div className={styles.cardBody}>
                      <h3 className={styles.subject}>{announcement.title}</h3>
                      <p className={styles.description}>{announcement.message}</p>

                      {announcement.image_url && (
                        <div
                          style={{
                            marginTop: "0.75rem",
                            marginBottom: "0.75rem",
                            borderRadius: "8px",
                            border: "1px solid #cbd5e1",
                            background: "#f8fafc",
                            padding: "0.5rem",
                            textAlign: "center",
                          }}
                        >
                          <img
                            src={announcement.image_url}
                            alt={announcement.title}
                            style={{
                              maxHeight: "240px",
                              maxWidth: "100%",
                              objectFit: "contain",
                              borderRadius: "6px",
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <div className={styles.cardFooter}>
                      <span className={styles.date}>
                        {formatDate(announcement.created_at)}
                      </span>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        {announcement.created_by_rep_id === user?.id &&
                        user?.role !== "admin" ? (
                          <span
                            style={{
                              fontSize: "0.8rem",
                              color: "#dc2626",
                              fontStyle: "italic",
                              alignSelf: "center",
                            }}
                          >
                            Self-approval disabled (Requires another Secretary)
                          </span>
                        ) : (
                          <>
                            <Button
                              size="sm"
                              variant="danger"
                              icon={FiX}
                              onClick={() =>
                                handleReviewAnnouncement(
                                  announcement.id,
                                  "reject"
                                )
                              }
                            >
                              Reject
                            </Button>
                            <Button
                              size="sm"
                              variant="success"
                              icon={FiCheck}
                              onClick={() =>
                                handleReviewAnnouncement(
                                  announcement.id,
                                  "approve"
                                )
                              }
                            >
                              Approve & Publish
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Create Announcement Modal */}
        <Modal
          isOpen={isAnnounceModalOpen}
          onClose={() => {
            setIsAnnounceModalOpen(false);
            handleRemoveImage();
          }}
          title="Create New Announcement"
        >
          <form onSubmit={handleCreateAnnouncement} className={styles.modalContent}>
            <Input
              label="Announcement Title"
              placeholder="e.g. Special Maintenance Notice / Event Updates"
              value={announceTitle}
              onChange={(e) => setAnnounceTitle(e.target.value)}
              required
            />

            <Textarea
              label="Announcement Message"
              placeholder="Write the full announcement text..."
              value={announceMessage}
              onChange={(e) => setAnnounceMessage(e.target.value)}
              rows={4}
              required
            />

            <Select
              label="Type"
              value={announceType}
              onChange={(e) => setAnnounceType(e.target.value)}
              options={[
                { value: "info", label: "Information" },
                { value: "success", label: "Success / Good News" },
                { value: "warning", label: "Notice / Warning" },
                { value: "urgent", label: "Urgent Alert" },
              ]}
            />

            {/* Optional Image Upload Field */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              <label
                style={{
                  fontSize: "0.875rem",
                  fontWeight: "600",
                  color: "#1e293b",
                }}
              >
                Attach Poster / Image (Optional)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleImageSelect}
                style={{
                  padding: "0.5rem",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  fontSize: "0.85rem",
                  background: "#f8fafc",
                }}
              />
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                Allowed formats: JPG, JPEG, PNG, WEBP (Max size: 5 MB)
              </span>

              {/* Image Preview Box */}
              {imagePreviewUrl && (
                <div
                  style={{
                    marginTop: "0.75rem",
                    position: "relative",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    padding: "0.5rem",
                    background: "#ffffff",
                    textAlign: "center",
                  }}
                >
                  <img
                    src={imagePreviewUrl}
                    alt="Preview"
                    style={{
                      maxHeight: "200px",
                      maxWidth: "100%",
                      objectFit: "contain",
                      borderRadius: "6px",
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    style={{
                      position: "absolute",
                      top: "10px",
                      right: "10px",
                      background: "#ef4444",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "50%",
                      width: "28px",
                      height: "28px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                    }}
                    title="Remove Image"
                  >
                    <FiX />
                  </button>
                </div>
              )}
            </div>

            <div className={styles.modalActions}>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setIsAnnounceModalOpen(false);
                  handleRemoveImage();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" loading={submittingAnnounce}>
                Submit Announcement
              </Button>
            </div>
          </form>
        </Modal>

        {/* Update Issue Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Update Report & Respond"
        >
          {selectedIssue && (
            <div className={styles.modalContent}>
              <div className={styles.detailRow}>
                <strong>Filed By:</strong>{" "}
                {selectedIssue.is_anonymous
                  ? "🔒 Anonymous Student"
                  : selectedIssue.students?.name}
              </div>
              <div className={styles.detailRow}>
                <strong>Department:</strong> {selectedIssue.department || selectedIssue.category}
              </div>
              <div className={styles.detailRow}>
                <strong>Subject:</strong> {selectedIssue.subject}
              </div>
              <div className={styles.detailRow}>
                <strong>Description:</strong>
                <p>{selectedIssue.description}</p>
              </div>

              {/* Conversation History */}
              <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid #e2e8f0' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '0.5rem', color: '#1e293b' }}>
                  💬 Conversation History
                </h4>
                {loadingReplies ? (
                  <p style={{ color: '#64748b', fontSize: '0.85rem' }}>Loading messages...</p>
                ) : replies.length === 0 ? (
                  <p style={{ color: '#94a3b8', fontSize: '0.85rem', fontStyle: 'italic' }}>No messages in thread yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '180px', overflowY: 'auto', marginBottom: '0.75rem', paddingRight: '0.25rem' }}>
                    {replies.map((reply) => {
                      const isRepSender = reply.sender_role !== 'student';
                      const isAnon = selectedIssue.is_anonymous && !isRepSender;
                      return (
                        <div
                          key={reply.id}
                          style={{
                            padding: '0.5rem 0.75rem',
                            borderRadius: '8px',
                            background: isRepSender ? '#f0fdf4' : '#f8fafc',
                            border: isRepSender ? '1px solid #bbf7d0' : '1px solid #e2e8f0',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                            <strong style={{ fontSize: '0.8rem', color: isRepSender ? '#166534' : '#334155' }}>
                              {isAnon ? "🔒 Anonymous Student" : reply.sender_name}
                            </strong>
                            <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                              {formatDate(reply.created_at, 'MMM d, h:mm a')}
                            </span>
                          </div>
                          <p style={{ margin: 0, fontSize: '0.85rem', color: '#1e293b', whiteSpace: 'pre-wrap' }}>
                            {reply.message}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <Select
                label="Update Status"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                options={[
                  { value: "pending", label: "Pending" },
                  { value: "in-progress", label: "In Progress" },
                  { value: "resolved", label: "Resolved" },
                  { value: "rejected", label: "Rejected" },
                ]}
              />

              <Textarea
                label="Representative Response"
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                placeholder="Write a response to the student..."
                rows={3}
              />

              <div className={styles.modalActions}>
                <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdateStatus} loading={updating}>
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </Layout>
  );
};

export default RepDashboard;
