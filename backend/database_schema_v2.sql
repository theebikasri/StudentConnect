-- Student Connect Safe Database Migration Script (Phase 1)
-- Run this in your Supabase SQL Editor

-- 1. Safely make legacy student fields optional (DROP NOT NULL constraint)
-- This ensures legacy data remains untouched while new registrations only require Name, Email, Phone, Password.
ALTER TABLE students ALTER COLUMN roll_number DROP NOT NULL;
ALTER TABLE students ALTER COLUMN hostel_name DROP NOT NULL;
ALTER TABLE students ALTER COLUMN room_number DROP NOT NULL;

-- 2. Add role column to students table if not exists (Default: 'student')
ALTER TABLE students ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'student';

-- 3. Add anonymous flag, department, and assigned representative fields to complaints table
ALTER TABLE complaints ADD COLUMN IF NOT EXISTS is_anonymous BOOLEAN DEFAULT false;
ALTER TABLE complaints ADD COLUMN IF NOT EXISTS department VARCHAR(50) DEFAULT 'other';
ALTER TABLE complaints ADD COLUMN IF NOT EXISTS assigned_rep_id UUID REFERENCES students(id);

-- 4. Create issue_replies table for 2-way conversation thread
CREATE TABLE IF NOT EXISTS issue_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL,
  sender_role VARCHAR(50) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 5. Create notifications table if not exists (Supports admin announcements, rep posts, and Secretary approval)
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info',
  target_audience VARCHAR(50) DEFAULT 'all',
  is_active BOOLEAN DEFAULT true,
  is_approved BOOLEAN DEFAULT true,
  status VARCHAR(20) DEFAULT 'approved',
  created_by_rep_id UUID REFERENCES students(id),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Ensure approval & image columns exist if notifications table already existed
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS is_approved BOOLEAN DEFAULT true;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'approved';
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS created_by_rep_id UUID REFERENCES students(id);
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS image_url TEXT;

-- 6. Create notification_reads table for tracking student read status
CREATE TABLE IF NOT EXISTS notification_reads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  read_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(notification_id, student_id)
);

-- 7. Add indexes for faster query performance
CREATE INDEX IF NOT EXISTS idx_students_role ON students(role);
CREATE INDEX IF NOT EXISTS idx_complaints_department ON complaints(department);
CREATE INDEX IF NOT EXISTS idx_complaints_assigned_rep ON complaints(assigned_rep_id);
CREATE INDEX IF NOT EXISTS idx_issue_replies_complaint ON issue_replies(complaint_id);
CREATE INDEX IF NOT EXISTS idx_notifications_status ON notifications(status);
