// Student Controller - Handles all student-related operations

const { getSupabase, getSupabaseAdmin } = require('../config/database');

// ============================================
// HELPER: Get local date string (YYYY-MM-DD format)
// This avoids UTC timezone issues
// ============================================
const getLocalDateString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// ============================================
// 1. GET TODAY'S MENU
// ============================================
// This function fetches the menu for today's date
const getTodaysMenu = async (req, res) => {
  try {
    const supabase = getSupabase();
    
    // Step 1: Get today's date in YYYY-MM-DD format (using local time)
    const today = getLocalDateString();
    
    // Step 2: Fetch menu from database for today's date
    const { data: menu, error } = await supabase
      .from('menus')
      .select('*')
      .eq('date', today)
      .single();
    
    // Step 3: Check if menu exists for today
    if (error || !menu) {
      return res.status(404).json({
        success: false,
        message: 'No menu available for today'
      });
    }
    
    // Step 4: Send menu in response
    res.status(200).json({
      success: true,
      message: 'Today\'s menu fetched successfully',
      data: menu
    });
    
  } catch (error) {
    console.error('Error in getTodaysMenu:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching menu',
      error: error.message
    });
  }
};

// ============================================
// 2. GET MENU BY DATE
// ============================================
// This function fetches menu for a specific date
const getMenuByDate = async (req, res) => {
  try {
    const supabase = getSupabase();
    
    // Step 1: Get date from query parameter (?date=2026-02-03)
    const { date } = req.query;
    
    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'Date parameter is required'
      });
    }
    
    // Step 2: Fetch menu from database
    const { data: menu, error } = await supabase
      .from('menus')
      .select('*')
      .eq('date', date)
      .single();
    
    if (error || !menu) {
      return res.status(404).json({
        success: false,
        message: `No menu available for ${date}`
      });
    }
    
    // Step 3: Send menu in response
    res.status(200).json({
      success: true,
      message: 'Menu fetched successfully',
      data: menu
    });
    
  } catch (error) {
    console.error('Error in getMenuByDate:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching menu',
      error: error.message
    });
  }
};

// ============================================
// 3. GET WEEKLY MENU
// ============================================
// Get menu for next 7 days
const getWeeklyMenu = async (req, res) => {
  try {
    const supabase = getSupabase();
    
    // Step 1: Get today's date
    const today = new Date();
    
    // Step 2: Get date 7 days from now
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    
    // Convert to YYYY-MM-DD format (using local time)
    const todayStr = getLocalDateString(today);
    const nextWeekStr = getLocalDateString(nextWeek);
    
    // Step 3: Fetch all menus between today and next week
    const { data: menus, error } = await supabase
      .from('menus')
      .select('*')
      .gte('date', todayStr)  // Greater than or equal to today
      .lte('date', nextWeekStr)  // Less than or equal to next week
      .order('date', { ascending: true });
    
    if (error) {
      throw error;
    }
    
    // Step 4: Send menus in response
    res.status(200).json({
      success: true,
      message: 'Weekly menu fetched successfully',
      count: menus.length,
      data: menus
    });
    
  } catch (error) {
    console.error('Error in getWeeklyMenu:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching weekly menu',
      error: error.message
    });
  }
};

// ============================================
// 4. SUBMIT RATING
// ============================================
// Student rates a meal (breakfast/lunch/dinner)
const submitRating = async (req, res) => {
  try {
    const supabase = getSupabase();
    
    // Step 1: Get data from request body
    const { studentId, menuId, mealType, rating, comment } = req.body;
    
    // Step 2: Validate required fields
    if (!studentId || !menuId || !mealType || !rating) {
      return res.status(400).json({
        success: false,
        message: 'studentId, menuId, mealType, and rating are required'
      });
    }
    
    // Step 3: Validate rating value (must be 1-5)
    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }
    
    // Step 4: Validate meal type
    const validMealTypes = ['breakfast', 'lunch', 'snacks', 'dinner'];
    if (!validMealTypes.includes(mealType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid meal type. Must be: breakfast, lunch, snacks, or dinner'
      });
    }
    
    // Step 5: Check if student already rated this meal
    const { data: existingRating } = await supabase
      .from('ratings')
      .select('*')
      .eq('student_id', studentId)
      .eq('menu_id', menuId)
      .eq('meal_type', mealType)
      .single();
    
    if (existingRating) {
      return res.status(400).json({
        success: false,
        message: 'You have already rated this meal'
      });
    }
    
    // Step 6: Insert rating into database
    const { data: newRating, error: insertError } = await supabase
      .from('ratings')
      .insert([{
        student_id: studentId,
        menu_id: menuId,
        meal_type: mealType,
        rating: rating,
        comment: comment || '',
        rating_date: getLocalDateString()
      }])
      .select()
      .single();
    
    if (insertError) {
      throw insertError;
    }
    
    // Step 7: Send success response
    res.status(201).json({
      success: true,
      message: 'Rating submitted successfully',
      data: newRating
    });
    
  } catch (error) {
    console.error('Error in submitRating:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting rating',
      error: error.message
    });
  }
};

// ============================================
// REPRESENTATIVE DIRECTORY & ISSUE DEPARTMENTS
// ============================================
const getRepresentatives = async (req, res) => {
  try {
    const supabase = getSupabaseAdmin();
    
    // Select ONLY name, role, phone_number, email. NO hostel or room number.
    const { data: reps, error } = await supabase
      .from("students")
      .select("id, name, role, phone_number, email")
      .neq("role", "student")
      .eq("is_active", true);

    if (error) throw error;

    res.json({
      success: true,
      data: reps || []
    });
  } catch (error) {
    console.error("Error in getRepresentatives:", error);
    res.status(500).json({ success: false, message: "Error fetching representative directory" });
  }
};

// ============================================
// 5. SUBMIT COMPLAINT / ISSUE
// ============================================
const submitComplaint = async (req, res) => {
  try {
    const supabase = getSupabaseAdmin();
    
    const { studentId, category, department, subject, description, priority, is_anonymous, meal_type, issue_date } = req.body;
    const effectiveStudentId = studentId || req.user?.id;
    
    if (!effectiveStudentId || !description) {
      return res.status(400).json({
        success: false,
        message: 'studentId and description are required'
      });
    }

    const issueDepartment = department || (
      category === 'food_quality' || category === 'quantity' ? 'mess' :
      category === 'hygiene' ? 'cleanliness' :
      category === 'service' ? 'discipline' : 'other'
    );

    const formattedSubject = subject || `${(category || issueDepartment).replace(/_/g, ' ')} Issue`;
    const formattedMealType = meal_type || 'other';
    const formattedIssueDate = issue_date || new Date().toISOString().split('T')[0];
    
    // Normalize category to prevent legacy DB CHECK constraint violations if active
    const allowedLegacyCategories = ['food_quality', 'hygiene', 'service', 'quantity', 'other'];
    const safeCategory = (category && allowedLegacyCategories.includes(category)) ? category : 'other';

    let imageUrl = null;
    if (req.file) {
      const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
      if (!allowedTypes.includes(req.file.mimetype)) {
        return res.status(400).json({
          success: false,
          message: "Invalid file type. Only JPG, JPEG, PNG, and WEBP images are allowed.",
        });
      }

      if (req.file.size > 5 * 1024 * 1024) {
        return res.status(400).json({
          success: false,
          message: "Image file size exceeds limit (Max: 5MB)",
        });
      }

      const fileExt = req.file.originalname.split(".").pop() || "jpg";
      const fileName = `complaint_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("announcements")
        .upload(fileName, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: true,
        });

      if (!uploadError) {
        const { data: urlData } = supabase.storage
          .from("announcements")
          .getPublicUrl(fileName);
        imageUrl = urlData?.publicUrl || null;
      } else {
        console.error("Storage upload error for complaint image:", uploadError);
      }
    }

    // Map department to assigned representative role
    let repRole = 'secretary';
    if (issueDepartment === 'mess') repRole = 'mess_rep';
    else if (issueDepartment === 'cleanliness') repRole = 'cleanliness_rep';
    else if (issueDepartment === 'discipline') repRole = 'discipline_rep';

    // Find assigned representative ID if available
    let assignedRepId = null;
    const { data: rep } = await supabase
      .from('students')
      .select('id')
      .eq('role', repRole)
      .eq('is_active', true)
      .limit(1)
      .maybeSingle();

    if (rep) {
      assignedRepId = rep.id;
    }
    
    const isAnon = is_anonymous === true || is_anonymous === 'true';

    const { data: newComplaint, error: insertError } = await supabase
      .from('complaints')
      .insert([{
        student_id: effectiveStudentId,
        category: safeCategory,
        department: issueDepartment,
        subject: formattedSubject,
        description,
        priority: priority || 'medium',
        status: 'pending',
        is_anonymous: isAnon,
        assigned_rep_id: assignedRepId,
        meal_type: formattedMealType,
        issue_date: formattedIssueDate,
        image_url: imageUrl
      }])
      .select()
      .single();
    
    if (insertError) {
      throw insertError;
    }
    
    res.status(201).json({
      success: true,
      message: 'Issue submitted successfully',
      data: newComplaint
    });
    
  } catch (error) {
    console.error('Error in submitComplaint:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting issue',
      error: error.message
    });
  }
};

// Get Representative Domain Issues (with strict Anonymous masking)
const getRepIssues = async (req, res) => {
  try {
    const supabase = getSupabaseAdmin();
    const role = req.user?.role || req.query?.role;

    if (!role) {
      return res.status(403).json({ success: false, message: "Unauthorized access: Role missing" });
    }

    const userId = req.user?.id;
    let query = supabase.from("complaints").select("*, students!student_id(id, name, email, phone_number, hostel_name, room_number)");

    if (role === "mess_rep") {
      query = userId ? query.or(`department.eq.mess,assigned_rep_id.eq.${userId}`) : query.eq("department", "mess");
    } else if (role === "cleanliness_rep") {
      query = userId ? query.or(`department.eq.cleanliness,assigned_rep_id.eq.${userId}`) : query.eq("department", "cleanliness");
    } else if (role === "discipline_rep") {
      query = userId ? query.or(`department.eq.discipline,assigned_rep_id.eq.${userId}`) : query.eq("department", "discipline");
    } else if (role === "secretary" || role === "joint_secretary") {
      query = userId ? query.or(`department.eq.other,assigned_rep_id.eq.${userId}`) : query.eq("department", "other");
    } else if (role !== "admin") {
      // Normal students cannot view representative issues
      return res.status(403).json({ success: false, message: "Access denied: Not a representative" });
    }

    const { data: complaints, error } = await query.order("created_at", { ascending: false });

    if (error) throw error;

    // Mask identity strictly if is_anonymous is true on the BACKEND
    const maskedComplaints = (complaints || []).map((c) => {
      const isAnon = c.is_anonymous === true || c.is_anonymous === 'true';
      if (isAnon) {
        return {
          ...c,
          is_anonymous: true,
          student_id: null,
          students: {
            name: "Anonymous",
            email: null,
            phone_number: null,
            hostel_name: null,
            room_number: null,
          },
        };
      }
      return {
        ...c,
        is_anonymous: false
      };
    });

    res.json({
      success: true,
      data: maskedComplaints,
    });
  } catch (error) {
    console.error("Error in getRepIssues:", error);
    res.status(500).json({ success: false, message: "Error fetching issues" });
  }
};

// Update Issue Status & Rep Response
const updateRepIssueStatus = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { complaintId } = req.params;
    const { status, admin_response } = req.body;

    const updateObj = {
      status,
      resolved_at: status === "resolved" ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    };

    if (admin_response) {
      updateObj.admin_response = admin_response;
    }

    const { data: updated, error } = await supabase
      .from("complaints")
      .update(updateObj)
      .eq("id", complaintId)
      .select()
      .single();

    if (error) throw error;

    // Store response in issue_replies if provided
    if (admin_response && req.user?.id) {
      await supabase.from("issue_replies").insert([
        {
          complaint_id: complaintId,
          sender_id: req.user.id,
          sender_role: req.user.role || "representative",
          message: admin_response,
        },
      ]);
    }

    res.json({
      success: true,
      message: "Issue updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Error in updateRepIssueStatus:", error);
    res.status(500).json({ success: false, message: "Error updating issue" });
  }
};

// Get Replies for a Complaint Thread
const getComplaintReplies = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { complaintId } = req.params;

    // Fetch complaint to check anonymity setting
    const { data: complaint } = await supabase
      .from("complaints")
      .select("is_anonymous")
      .eq("id", complaintId)
      .single();

    const { data: replies, error } = await supabase
      .from("issue_replies")
      .select("*, sender:students(id, name, role)")
      .eq("complaint_id", complaintId)
      .order("created_at", { ascending: true });

    if (error) throw error;

    const formattedReplies = (replies || []).map((reply) => {
      const isStudentSender = reply.sender_role === "student";
      const isAnon = complaint?.is_anonymous && isStudentSender;

      let senderDisplayName = reply.sender?.name;
      if (isAnon) {
        senderDisplayName = "🔒 Anonymous Student";
      } else if (!isStudentSender) {
        const roleLabels = {
          mess_rep: "Mess Representative",
          cleanliness_rep: "Cleanliness Representative",
          discipline_rep: "Discipline Representative",
          secretary: "Secretary",
          joint_secretary: "Joint Secretary",
          admin: "Administrator",
        };
        const roleTitle = roleLabels[reply.sender_role] || "Representative";
        senderDisplayName = reply.sender?.name
          ? `${reply.sender.name} (${roleTitle})`
          : roleTitle;
      } else if (!senderDisplayName) {
        senderDisplayName = "Student";
      }

      return {
        id: reply.id,
        complaint_id: reply.complaint_id,
        sender_id: reply.sender_id,
        sender_role: reply.sender_role,
        sender_name: senderDisplayName,
        message: reply.message,
        created_at: reply.created_at,
      };
    });

    res.json({
      success: true,
      data: formattedReplies,
    });
  } catch (error) {
    console.error("Error in getComplaintReplies:", error);
    res.status(500).json({ success: false, message: "Error fetching issue replies" });
  }
};

// Add Reply to a Complaint Thread
const addComplaintReply = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { complaintId } = req.params;
    const { message } = req.body;
    const senderId = req.user?.id || req.body.senderId;
    const senderRole = req.user?.role || req.body.senderRole || "student";

    if (!message || !senderId) {
      return res.status(400).json({
        success: false,
        message: "Message text and sender ID are required",
      });
    }

    const { data: newReply, error } = await supabase
      .from("issue_replies")
      .insert([
        {
          complaint_id: complaintId,
          sender_id: senderId,
          sender_role: senderRole,
          message,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    const isRep = senderRole !== "student";
    const updateObj = { updated_at: new Date().toISOString() };
    if (isRep) {
      updateObj.admin_response = message;
    }

    await supabase
      .from("complaints")
      .update(updateObj)
      .eq("id", complaintId);

    res.status(201).json({
      success: true,
      message: "Reply added successfully",
      data: newReply,
    });
  } catch (error) {
    console.error("Error in addComplaintReply:", error);
    res.status(500).json({ success: false, message: "Error adding reply" });
  }
};

// ============================================
// 6. GET STUDENT'S COMPLAINTS
// ============================================
// Get all complaints submitted by a student
const getMyComplaints = async (req, res) => {
  try {
    const supabase = getSupabase();
    
    // Step 1: Get student ID from URL parameter
    const { studentId } = req.params;
    
    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: 'Student ID is required'
      });
    }
    
    // Step 2: Fetch all complaints by this student
    const { data: complaints, error } = await supabase
      .from('complaints')
      .select('*')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });
    
    if (error) {
      throw error;
    }
    
    // Step 3: Send complaints in response
    res.status(200).json({
      success: true,
      count: complaints.length,
      data: complaints
    });
    
  } catch (error) {
    console.error('Error in getMyComplaints:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching complaints',
      error: error.message
    });
  }
};

// ============================================
// 7. MEAL ATTENDANCE FUNCTIONS
// ============================================

// Mark attendance for a meal
const markMealAttendance = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { studentId, date, mealType, status } = req.body;

    if (!studentId || !date || !mealType || !status) {
      return res.status(400).json({
        success: false,
        message: 'studentId, date, mealType, and status are required'
      });
    }

    // Validate meal type
    const validMealTypes = ['breakfast', 'lunch', 'snacks', 'dinner'];
    if (!validMealTypes.includes(mealType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid meal type'
      });
    }

    // Validate status
    if (!['present', 'absent'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be present or absent'
      });
    }

    // Upsert attendance (insert or update)
    const { data: attendance, error } = await supabase
      .from('meal_attendance')
      .upsert({
        student_id: studentId,
        date,
        meal_type: mealType,
        status,
        marked_at: new Date().toISOString()
      }, {
        onConflict: 'student_id,date,meal_type'
      })
      .select()
      .single();

    if (error) throw error;

    res.status(200).json({
      success: true,
      message: `Attendance marked as ${status} for ${mealType}`,
      data: attendance
    });

  } catch (error) {
    console.error('Error in markMealAttendance:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking attendance',
      error: error.message
    });
  }
};

// Get my attendance history
const getMyAttendance = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { studentId } = req.params;
    const { startDate, endDate } = req.query;

    let query = supabase
      .from('meal_attendance')
      .select('*')
      .eq('student_id', studentId)
      .order('date', { ascending: false });

    if (startDate) {
      query = query.gte('date', startDate);
    }
    if (endDate) {
      query = query.lte('date', endDate);
    }

    const { data: attendance, error } = await query;

    if (error) throw error;

    res.status(200).json({
      success: true,
      count: attendance.length,
      data: attendance
    });

  } catch (error) {
    console.error('Error in getMyAttendance:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching attendance',
      error: error.message
    });
  }
};

// Get today's attendance status for a student
const getTodayAttendanceStatus = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { studentId } = req.params;
    
    // Use local date helper to avoid timezone issues
    const today = getLocalDateString();
    
    console.log('📅 Fetching attendance for date:', today, 'studentId:', studentId);

    const { data: attendance, error } = await supabase
      .from('meal_attendance')
      .select('*')
      .eq('student_id', studentId)
      .eq('date', today);

    if (error) throw error;

    // Create a map of meal type to status
    const statusMap = {};
    const mealTypes = ['breakfast', 'lunch', 'snacks', 'dinner'];
    
    mealTypes.forEach(type => {
      const record = (attendance || []).find(a => a.meal_type === type);
      statusMap[type] = record ? record.status : null;
    });

    res.status(200).json({
      success: true,
      date: today,
      data: statusMap
    });

  } catch (error) {
    console.error('Error in getTodayAttendanceStatus:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching attendance status',
      error: error.message
    });
  }
};

// ============================================
// 8. NOTIFICATION FUNCTIONS
// ============================================

// Get all notifications for students
const getNotifications = async (req, res) => {
  try {
    const supabase = getSupabaseAdmin();
    const studentId = req.user?.id;

    // Fetch all active and approved notifications
    const { data: notifications, error } = await supabase
      .from('notifications')
      .select('*, creator:students(name, role)')
      .eq('is_active', true)
      .eq('is_approved', true)
      .order('created_at', { ascending: false });

    // Handle case where table doesn't exist
    if (error) {
      if (error.code === '42P01' || error.message?.includes('does not exist')) {
        return res.status(200).json({
          success: true,
          count: 0,
          data: [],
          message: 'No notifications table found. Please run database migrations.'
        });
      }
      throw error;
    }

    // If student is logged in, also fetch read status
    let readNotificationIds = [];
    if (studentId) {
      const { data: reads } = await supabase
        .from('notification_reads')
        .select('notification_id')
        .eq('student_id', studentId);
      
      readNotificationIds = (reads || []).map(r => r.notification_id);
    }

    // Add isRead flag to each notification
    const notificationsWithStatus = (notifications || []).map(n => ({
      ...n,
      isRead: readNotificationIds.includes(n.id)
    }));

    res.status(200).json({
      success: true,
      count: notifications.length,
      data: notificationsWithStatus
    });

  } catch (error) {
    console.error('Error in getNotifications:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching notifications',
      error: error.message
    });
  }
};

// Mark notification as read
const markNotificationRead = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { notificationId } = req.params;
    const studentId = req.user?.id;

    if (!studentId) {
      return res.status(401).json({
        success: false,
        message: 'Student ID required'
      });
    }

    const { data, error } = await supabase
      .from('notification_reads')
      .upsert({
        notification_id: notificationId,
        student_id: studentId,
        read_at: new Date().toISOString()
      }, {
        onConflict: 'notification_id,student_id'
      })
      .select()
      .single();

    if (error) throw error;

    res.status(200).json({
      success: true,
      message: 'Notification marked as read'
    });

  } catch (error) {
    console.error('Error in markNotificationRead:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking notification as read',
      error: error.message
    });
  }
};

// Get unread notification count
const getUnreadCount = async (req, res) => {
  try {
    const supabase = getSupabase();
    const studentId = req.user?.id;

    if (!studentId) {
      return res.status(401).json({
        success: false,
        message: 'Student ID required'
      });
    }

    // Get total approved active notifications
    const { count: totalCount } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)
      .eq('is_approved', true);

    // Get read notifications count
    const { count: readCount } = await supabase
      .from('notification_reads')
      .select('*', { count: 'exact', head: true })
      .eq('student_id', studentId);

    const unreadCount = (totalCount || 0) - (readCount || 0);

    res.status(200).json({
      success: true,
      data: {
        total: totalCount || 0,
        read: readCount || 0,
        unread: unreadCount > 0 ? unreadCount : 0
      }
    });

  } catch (error) {
    console.error('Error in getUnreadCount:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching unread count',
      error: error.message
    });
  }
};

// ============================================
// 9. ANNOUNCEMENT & IMAGE UPLOAD FUNCTIONS
// ============================================

// Create Representative Announcement (with optional image)
const createAnnouncement = async (req, res) => {
  try {
    const supabase = getSupabaseAdmin();
    const { title, message, type } = req.body;
    const repId = req.user?.id;
    const repRole = req.user?.role;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required",
      });
    }

    const repRoles = ["mess_rep", "cleanliness_rep", "discipline_rep", "secretary", "joint_secretary", "admin"];
    if (!repRole || !repRoles.includes(repRole)) {
      return res.status(403).json({
        success: false,
        message: "Only authorized representatives can create announcements",
      });
    }

    let imageUrl = null;

    // Handle file upload to Supabase Storage if an image was attached
    if (req.file) {
      const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
      if (!allowedTypes.includes(req.file.mimetype)) {
        return res.status(400).json({
          success: false,
          message: "Invalid file type. Only JPG, JPEG, PNG, and WEBP images are allowed.",
        });
      }

      // Max size: 5MB
      if (req.file.size > 5 * 1024 * 1024) {
        return res.status(400).json({
          success: false,
          message: "Image file size exceeds limit (Max: 5MB)",
        });
      }

      // Use Supabase Admin (service-role) for storage operations
      const supabaseAdmin = getSupabaseAdmin();

      // Check if bucket exists, create if missing
      const { data: existingBucket, error: getBucketErr } = await supabaseAdmin.storage.getBucket("announcements");
      if (getBucketErr || !existingBucket) {
        console.log("Announcement bucket not found, attempting bucket creation via admin client...");
        const { error: createBucketErr } = await supabaseAdmin.storage.createBucket("announcements", { public: true });
        if (createBucketErr && !createBucketErr.message?.includes("already exists")) {
          console.error("Storage bucket creation error:", createBucketErr);
        }
      }

      const fileExt = req.file.originalname.split(".").pop() || "jpg";
      const fileName = `announcement_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;

      const { error: uploadError } = await supabaseAdmin.storage
        .from("announcements")
        .upload(fileName, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: true,
        });

      if (uploadError) {
        console.error("Supabase Storage Upload Error Details:", uploadError);
        throw new Error(`Failed to upload announcement image to storage: ${uploadError.message || "Storage error"}`);
      }

      const { data: urlData } = supabaseAdmin.storage
        .from("announcements")
        .getPublicUrl(fileName);

      imageUrl = urlData?.publicUrl || null;
    }

    const isSecretaryOrAdmin = ["secretary", "joint_secretary", "admin"].includes(repRole);
    const status = isSecretaryOrAdmin ? "approved" : "pending_approval";
    const is_approved = isSecretaryOrAdmin;

    const { data: announcement, error } = await supabase
      .from("notifications")
      .insert([
        {
          title,
          message,
          type: type || "info",
          image_url: imageUrl,
          target_audience: "all",
          is_active: true,
          is_approved,
          status,
          created_by_rep_id: repId,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: is_approved
        ? "Announcement published successfully!"
        : "Announcement submitted successfully! Pending Secretary approval.",
      data: announcement,
    });
  } catch (error) {
    console.error("Error in createAnnouncement:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Error creating announcement",
    });
  }
};

// Get Pending Announcements for Secretary Review
const getPendingAnnouncements = async (req, res) => {
  try {
    const supabase = getSupabaseAdmin();
    const userRole = req.user?.role;

    if (!["secretary", "joint_secretary", "admin"].includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only Secretary/Joint Secretary can review announcements.",
      });
    }

    const { data: pending, error } = await supabase
      .from("notifications")
      .select("*, creator:students(id, name, role)")
      .eq("status", "pending_approval")
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      count: pending ? pending.length : 0,
      data: pending || [],
    });
  } catch (error) {
    console.error("Error in getPendingAnnouncements:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching pending announcements",
    });
  }
};

// Review (Approve/Reject) Announcement by Secretary
const reviewAnnouncement = async (req, res) => {
  try {
    const supabase = getSupabaseAdmin();
    const { notificationId } = req.params;
    const { action } = req.body; // 'approve' or 'reject'
    const reviewerId = req.user?.id;
    const reviewerRole = req.user?.role;

    if (!["secretary", "joint_secretary", "admin"].includes(reviewerRole)) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only Secretary/Joint Secretary can approve announcements.",
      });
    }

    const { data: existing } = await supabase
      .from("notifications")
      .select("*")
      .eq("id", notificationId)
      .single();

    if (!existing) {
      return res.status(404).json({ success: false, message: "Announcement not found" });
    }

    // Security check: Representatives cannot approve their own announcements (unless Admin)
    if (existing.created_by_rep_id === reviewerId && reviewerRole !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You cannot approve your own announcement. Another Secretary must review it.",
      });
    }

    const isApprove = action === "approve";
    const updateObj = {
      status: isApprove ? "approved" : "rejected",
      is_approved: isApprove,
    };

    const { data: updated, error } = await supabase
      .from("notifications")
      .update(updateObj)
      .eq("id", notificationId)
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      message: `Announcement ${isApprove ? "approved and published" : "rejected"} successfully`,
      data: updated,
    });
  } catch (error) {
    console.error("Error in reviewAnnouncement:", error);
    res.status(500).json({
      success: false,
      message: "Error reviewing announcement",
    });
  }
};

// ============================================
// EXPORT ALL FUNCTIONS
// ============================================
module.exports = {
  getTodaysMenu,
  getMenuByDate,
  getWeeklyMenu,
  submitRating,
  submitComplaint,
  getMyComplaints,
  getRepresentatives,
  getRepIssues,
  updateRepIssueStatus,
  getComplaintReplies,
  addComplaintReply,
  // Meal Attendance
  markMealAttendance,
  getMyAttendance,
  getTodayAttendanceStatus,
  // Notifications
  getNotifications,
  markNotificationRead,
  getUnreadCount,
  // Announcements
  createAnnouncement,
  getPendingAnnouncements,
  reviewAnnouncement,
};
