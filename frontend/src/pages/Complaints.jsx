import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { format } from 'date-fns'
import { 
  FiAlertCircle, 
  FiPlus, 
  FiCheck, 
  FiClock, 
  FiLoader,
  FiMessageSquare,
  FiChevronDown,
  FiChevronUp
} from 'react-icons/fi'
import Layout from '../components/layout/Layout'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import Input from '../components/ui/Input'
import Textarea from '../components/ui/Textarea'
import Select from '../components/ui/Select'
import Loader from '../components/ui/Loader'
import EmptyState from '../components/ui/EmptyState'
import { complaintAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import styles from './Complaints.module.css'

const Complaints = () => {
  const { user } = useAuth()
  const location = useLocation()
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [expandedId, setExpandedId] = useState(null)
  const [repliesMap, setRepliesMap] = useState({})
  const [loadingReplies, setLoadingReplies] = useState({})
  const [replyInput, setReplyInput] = useState({})
  const [sendingReply, setSendingReply] = useState({})
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const todayStr = new Date().toISOString().split('T')[0]

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
      if (!allowedTypes.includes(file.type)) {
        toast.error('Only JPG, JPEG, PNG, and WEBP images are allowed')
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size must be less than 5MB')
        return
      }
      setSelectedImage(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const handleRemoveImage = () => {
    setSelectedImage(null)
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview)
    }
    setImagePreview(null)
  }
  const [formData, setFormData] = useState({
    department: 'mess',
    category: 'food_quality',
    meal_type: 'other',
    issue_date: todayStr,
    description: '',
    priority: 'medium',
    is_anonymous: false
  })

  useEffect(() => {
    if (location.state?.department) {
      const dept = location.state.department;
      setFormData(prev => ({
        ...prev,
        department: dept,
        category: dept === 'mess' ? 'food_quality' : dept === 'cleanliness' ? 'corridor' : dept === 'discipline' ? 'noise' : 'facility'
      }));
      setShowModal(true);
    }
  }, [location.state]);

  const departments = [
    { value: 'mess', label: 'Mess Issues' },
    { value: 'cleanliness', label: 'Cleanliness Issues' },
    { value: 'discipline', label: 'Discipline Issues' },
    { value: 'other', label: 'Other Issues' }
  ]

  const mealOptions = [
    { value: 'breakfast', label: 'Breakfast' },
    { value: 'lunch', label: 'Lunch' },
    { value: 'snacks', label: 'Snacks' },
    { value: 'dinner', label: 'Dinner' },
    { value: 'other', label: 'Other' },
  ]

  const categoriesMap = {
    mess: [
      { value: 'food_quality', label: 'Food Quality' },
      { value: 'quantity', label: 'Food Quantity' },
      { value: 'service', label: 'Mess Service' },
      { value: 'hygiene', label: 'Mess Hygiene' },
    ],
    cleanliness: [
      { value: 'corridor', label: 'Corridor & Stairs' },
      { value: 'washroom', label: 'Washroom Hygiene' },
      { value: 'waste', label: 'Garbage & Waste Disposal' },
      { value: 'room', label: 'Room Cleanliness' },
    ],
    discipline: [
      { value: 'noise', label: 'Late Night Noise' },
      { value: 'behavior', label: 'Misbehavior / Harassment' },
      { value: 'rules', label: 'Hostel Rule Violation' },
    ],
    other: [
      { value: 'facility', label: 'Facility / Maintenance' },
      { value: 'general', label: 'General Query' },
    ],
  }

  const priorities = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' }
  ]

  useEffect(() => {
    fetchComplaints()
  }, [])

  const fetchComplaints = async () => {
    try {
      setLoading(true)
      const response = await complaintAPI.getMyComplaints()
      if (response?.data?.success) {
        setComplaints(Array.isArray(response.data.data) ? response.data.data : [])
      } else {
        setComplaints([])
      }
    } catch (error) {
      console.error('Error fetching issues:', error)
      toast.error('Failed to load issues')
      setComplaints([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.description) {
      toast.error('Please fill in the description')
      return
    }

    if (!user?.id) {
      toast.error('Session expired. Please log in again.')
      return
    }

    try {
      setSubmitting(true)
      
      let payload
      if (selectedImage) {
        payload = new FormData()
        payload.append('studentId', user.id)
        payload.append('department', formData.department)
        payload.append('category', formData.category)
        payload.append('meal_type', formData.meal_type)
        payload.append('issue_date', formData.issue_date)
        payload.append('description', formData.description)
        payload.append('priority', formData.priority)
        payload.append('is_anonymous', formData.is_anonymous)
        payload.append('image', selectedImage)
      } else {
        payload = {
          studentId: user.id,
          department: formData.department,
          category: formData.category,
          meal_type: formData.meal_type,
          issue_date: formData.issue_date,
          description: formData.description,
          priority: formData.priority,
          is_anonymous: formData.is_anonymous
        }
      }

      const response = await complaintAPI.create(payload)
      
      if (response?.data?.success) {
        toast.success('Report submitted successfully!')
        setShowModal(false)
        handleRemoveImage()
        setFormData({
          department: 'mess',
          category: 'food_quality',
          meal_type: 'other',
          issue_date: todayStr,
          description: '',
          priority: 'medium',
          is_anonymous: false
        })
        fetchComplaints()
      } else {
        toast.error(response?.data?.message || 'Failed to submit report')
      }
    } catch (error) {
      console.error('Error submitting complaint:', error)
      toast.error(error.response?.data?.message || error.message || 'Failed to submit report')
    } finally {
      setSubmitting(false)
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'resolved': return <FiCheck />
      case 'in-progress': return <FiLoader className={styles.spinning} />
      case 'rejected': return <FiAlertCircle />
      default: return <FiClock />
    }
  }

  const getStatusVariant = (status) => {
    switch (status) {
      case 'resolved': return 'success'
      case 'in-progress': return 'warning'
      case 'rejected': return 'danger'
      default: return 'default'
    }
  }

  const getPriorityVariant = (priority) => {
    switch (priority) {
      case 'high': return 'danger'
      case 'medium': return 'warning'
      default: return 'info'
    }
  }

  const getCategoryLabel = (category) => {
    if (!category) return 'General'
    const allCategories = Object.values(categoriesMap).flat()
    const cat = allCategories.find(c => c.value === category)
    return cat ? cat.label : category.replace(/_/g, ' ')
  }

  const formatDate = (dateStr, formatPattern = 'MMM dd, yyyy • hh:mm a') => {
    if (!dateStr) return 'Recently'
    try {
      const d = new Date(dateStr)
      if (isNaN(d.getTime())) return 'Recently'
      return format(d, formatPattern)
    } catch (e) {
      return 'Recently'
    }
  }

  const fetchReplies = async (complaintId) => {
    try {
      setLoadingReplies(prev => ({ ...prev, [complaintId]: true }))
      const res = await complaintAPI.getReplies(complaintId)
      if (res.data.success) {
        setRepliesMap(prev => ({ ...prev, [complaintId]: res.data.data || [] }))
      }
    } catch (error) {
      console.error("Error fetching replies:", error)
    } finally {
      setLoadingReplies(prev => ({ ...prev, [complaintId]: false }))
    }
  }

  const handleSendReply = async (complaintId) => {
    const text = replyInput[complaintId]
    if (!text || !text.trim()) return

    try {
      setSendingReply(prev => ({ ...prev, [complaintId]: true }))
      const res = await complaintAPI.addReply(complaintId, { message: text.trim() })
      if (res.data.success) {
        toast.success("Reply sent!")
        setReplyInput(prev => ({ ...prev, [complaintId]: "" }))
        fetchReplies(complaintId)
      }
    } catch (error) {
      toast.error("Failed to send reply")
    } finally {
      setSendingReply(prev => ({ ...prev, [complaintId]: false }))
    }
  }

  const toggleExpand = (id) => {
    if (expandedId !== id) {
      fetchReplies(id)
      setExpandedId(id)
    } else {
      setExpandedId(null)
    }
  }

  if (loading) {
    return (
      <Layout>
        <Loader fullScreen />
      </Layout>
    )
  }

  return (
    <Layout>
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1>My Complaints</h1>
            <p>Submit and track your complaints</p>
          </div>
          <Button icon={FiPlus} onClick={() => setShowModal(true)}>
            New Complaint
          </Button>
        </header>

        {complaints.length === 0 ? (
          <EmptyState
            icon={FiMessageSquare}
            title="No complaints yet"
            description="You haven't submitted any complaints. If you have any issues, feel free to submit one."
            action={
              <Button icon={FiPlus} onClick={() => setShowModal(true)}>
                Submit Complaint
              </Button>
            }
          />
        ) : (
          <div className={styles.complaintsList}>
            {complaints.map(complaint => (
              <Card key={complaint.id} className={styles.complaintCard}>
                <div 
                  className={styles.complaintHeader}
                  onClick={() => toggleExpand(complaint.id)}
                >
                  <div className={styles.complaintInfo}>
                    <span className={styles.category}>
                      {getCategoryLabel(complaint.category)} {complaint.meal_type && complaint.meal_type !== 'other' ? `• ${complaint.meal_type.toUpperCase()}` : ''}
                    </span>
                    <h3>{complaint.subject || complaint.description?.slice(0, 60)}</h3>
                    <span className={styles.date}>
                      Issue Date: {formatDate(complaint.issue_date || complaint.created_at, 'MMM dd, yyyy')}
                    </span>
                  </div>
                  <div className={styles.complaintMeta}>
                    <Badge variant={getPriorityVariant(complaint.priority)}>
                      {complaint.priority}
                    </Badge>
                    <Badge variant={getStatusVariant(complaint.status)}>
                      {getStatusIcon(complaint.status)}
                      <span>{complaint.status}</span>
                    </Badge>
                    {expandedId === complaint.id ? <FiChevronUp /> : <FiChevronDown />}
                  </div>
                </div>

                {expandedId === complaint.id && (
                  <div className={styles.complaintDetails}>
                    <div className={styles.detailSection}>
                      <h4>Description</h4>
                      <p>{complaint.description}</p>
                      {complaint.image_url && (
                        <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9' }}>
                          <h4 style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '0.35rem' }}>📷 Attached Photo Evidence:</h4>
                          <a href={complaint.image_url} target="_blank" rel="noopener noreferrer">
                            <img
                              src={complaint.image_url}
                              alt="Complaint evidence"
                              style={{ maxWidth: '100%', maxHeight: '250px', borderRadius: '8px', border: '1px solid #cbd5e1', objectFit: 'cover' }}
                            />
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Conversation Thread */}
                    <div className={styles.threadSection} style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
                      <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                        <FiMessageSquare /> Conversation Thread
                      </h4>

                      {loadingReplies[complaint.id] ? (
                        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Loading thread...</p>
                      ) : (
                        <div className={styles.repliesList} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
                          {(repliesMap[complaint.id] || []).length === 0 ? (
                            <p style={{ color: '#94a3b8', fontSize: '0.85rem', fontStyle: 'italic' }}>No replies yet. Your report is under review by representatives.</p>
                          ) : (
                            (repliesMap[complaint.id] || []).map((reply) => {
                              const isMe = reply.sender_role === 'student';
                              return (
                                <div
                                  key={reply.id}
                                  style={{
                                    alignSelf: isMe ? 'flex-end' : 'flex-start',
                                    maxWidth: '85%',
                                    padding: '0.75rem 1rem',
                                    borderRadius: '12px',
                                    background: isMe ? '#eff6ff' : '#f8fafc',
                                    border: isMe ? '1px solid #bfdbfe' : '1px solid #e2e8f0',
                                  }}
                                >
                                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.25rem' }}>
                                    <strong style={{ fontSize: '0.85rem', color: isMe ? '#1d4ed8' : '#334155' }}>
                                      {reply.sender_name}
                                    </strong>
                                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                                      {formatDate(reply.created_at, 'MMM d, h:mm a')}
                                    </span>
                                  </div>
                                  <p style={{ margin: 0, fontSize: '0.9rem', color: '#1e293b', whiteSpace: 'pre-wrap' }}>
                                    {reply.message}
                                  </p>
                                </div>
                              );
                            })
                          )}
                        </div>
                      )}

                      {/* Follow-up Reply Input */}
                      {complaint.status !== 'resolved' && (
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                          <input
                            type="text"
                            placeholder="Type a reply to representatives..."
                            value={replyInput[complaint.id] || ''}
                            onChange={(e) => setReplyInput(prev => ({ ...prev, [complaint.id]: e.target.value }))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSendReply(complaint.id);
                              }
                            }}
                            style={{
                              flex: 1,
                              padding: '0.5rem 0.75rem',
                              borderRadius: '6px',
                              border: '1px solid #cbd5e1',
                              fontSize: '0.9rem'
                            }}
                          />
                          <Button
                            size="sm"
                            loading={sendingReply[complaint.id]}
                            onClick={() => handleSendReply(complaint.id)}
                          >
                            Send
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}

        {/* New Report Modal */}
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title="Submit New Issue / Report"
        >
          <form onSubmit={handleSubmit} className={styles.form}>
            <Select
              label="Department"
              value={formData.department}
              onChange={(e) => {
                const dept = e.target.value;
                const defaultCat = categoriesMap[dept]?.[0]?.value || '';
                setFormData({ ...formData, department: dept, category: defaultCat });
              }}
              options={departments}
              required
            />

            <Select
              label="Meal / Menu"
              value={formData.meal_type}
              onChange={(e) => setFormData({ ...formData, meal_type: e.target.value })}
              options={mealOptions}
            />

            <Input
              label="Date of Issue"
              type="date"
              value={formData.issue_date}
              onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
              max={todayStr}
              required
            />

            <Select
              label="Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              options={categoriesMap[formData.department] || []}
              required
            />

            <Select
              label="Priority"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              options={priorities}
            />

            <Textarea
              label="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe your issue in detail..."
              rows={4}
              required
            />

            {/* Photo Evidence Upload */}
            <div style={{ margin: "0.75rem 0" }}>
              <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "600", color: "#334155", marginBottom: "0.35rem" }}>
                📷 Photo Evidence <span style={{ color: "#94a3b8", fontWeight: "normal" }}>(Optional)</span>
              </label>

              {!imagePreview ? (
                <div
                  style={{
                    border: "2px dashed #cbd5e1",
                    borderRadius: "8px",
                    padding: "1rem",
                    textAlign: "center",
                    background: "#f8fafc",
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                  onClick={() => document.getElementById("complaintImageInput").click()}
                >
                  <input
                    type="file"
                    id="complaintImageInput"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleImageChange}
                    style={{ display: "none" }}
                  />
                  <p style={{ margin: 0, fontSize: "0.85rem", color: "#64748b" }}>
                    Click to select an image (JPG, PNG, WEBP, max 5MB)
                  </p>
                </div>
              ) : (
                <div style={{ position: "relative", display: "inline-block", maxWidth: "180px", marginTop: "0.25rem" }}>
                  <img
                    src={imagePreview}
                    alt="Evidence preview"
                    style={{ width: "100%", maxHeight: "140px", objectFit: "cover", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    style={{
                      position: "absolute",
                      top: "4px",
                      right: "4px",
                      background: "#ef4444",
                      color: "#fff",
                      border: "none",
                      borderRadius: "50%",
                      width: "22px",
                      height: "22px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "12px",
                      fontWeight: "bold"
                    }}
                    title="Remove Image"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>

            <div style={{ margin: "0.5rem 0", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <input
                type="checkbox"
                id="is_anonymous"
                checked={formData.is_anonymous}
                onChange={(e) => setFormData({ ...formData, is_anonymous: e.target.checked })}
                style={{ width: "18px", height: "18px", cursor: "pointer" }}
              />
              <label htmlFor="is_anonymous" style={{ cursor: "pointer", fontSize: "0.95rem", fontWeight: "500" }}>
                🔒 Submit Anonymously (Hide my name & contact from Representatives)
              </label>
            </div>

            <div className={styles.formActions}>
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => setShowModal(false)}
              >
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                Submit Report
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </Layout>
  )
}

export default Complaints
