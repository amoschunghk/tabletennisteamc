export type Language = "zh" | "en";

export type UserRole = "student" | "coach";
export type SquadType = "main" | "reserve" | "coach";
export type AttendanceStatus = "present" | "late" | "leave" | "absent";
export type LeaveStatus = "pending" | "approved" | "rejected";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  squad: SquadType;
  player_number: number | null;
  phone?: string | null;
  emergency_contact?: string | null;
  created_at?: string;
}

export interface TrainingSession {
  id: string;
  title: string;
  session_date: string; // YYYY-MM-DD
  start_time: string;   // HH:mm
  end_time: string;     // HH:mm
  venue: string;
  coaches: string;
  remarks?: string;
  created_by?: string | null;
  created_at?: string;
}

export interface AttendanceRecord {
  id: string;
  session_id: string;
  student_id: string;
  status: AttendanceStatus;
  eta_time?: string | null;
  reason?: string | null;
  recorded_by?: string | null;
  updated_at: string;
}

export interface LeaveRequest {
  id: string;
  student_id: string;
  session_id?: string | null;
  leave_date: string;
  reason: string;
  status: LeaveStatus;
  reviewed_by?: string | null;
  review_note?: string | null;
  created_at: string;
}

export interface LateNotification {
  id: string;
  student_id: string;
  session_id?: string | null;
  late_date: string;
  eta_time: string;
  reason: string;
  created_at: string;
}

export interface Announcement {
  id: string;
  title_zh: string;
  title_en: string;
  content_zh: string;
  content_en: string;
  is_pinned: boolean;
  created_by?: string | null;
  created_at: string;
}
