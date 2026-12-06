import {
  Announcement,
  AttendanceRecord,
  LateNotification,
  LeaveRequest,
  TrainingSession,
  UserProfile,
} from "@/types";

export interface DemoStore {
  profiles: UserProfile[];
  sessions: TrainingSession[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  lates: LateNotification[];
  announcements: Announcement[];
  currentUserId: string | null;
}

const today = new Date();
const formatDate = (offsetDays: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
};

export const INITIAL_DEMO_PROFILES: UserProfile[] = [
  {
    id: "coach-1",
    email: "coach.leung@hksapid-ttc.demo",
    full_name: "梁金祐教練",
    role: "coach",
    squad: "coach",
    player_number: null,
    phone: "9123 4567",
  },
  {
    id: "coach-2",
    email: "coach.chung@hksapid-ttc.demo",
    full_name: "鍾穎康教練",
    role: "coach",
    squad: "coach",
    player_number: null,
    phone: "9234 5678",
  },
  { id: "stu-1", email: "player1@hksapid-ttc.demo", full_name: "陳小明", role: "student", squad: "main", player_number: 1 },
  { id: "stu-2", email: "player2@hksapid-ttc.demo", full_name: "李志豪", role: "student", squad: "main", player_number: 2 },
  { id: "stu-3", email: "player3@hksapid-ttc.demo", full_name: "張家樂", role: "student", squad: "main", player_number: 3 },
  { id: "stu-4", email: "player4@hksapid-ttc.demo", full_name: "黃詠欣", role: "student", squad: "main", player_number: 4 },
  { id: "stu-5", email: "player5@hksapid-ttc.demo", full_name: "林俊傑", role: "student", squad: "main", player_number: 5 },
  { id: "stu-6", email: "player6@hksapid-ttc.demo", full_name: "吳嘉敏", role: "student", squad: "main", player_number: 6 },
  { id: "stu-7", email: "player7@hksapid-ttc.demo", full_name: "周子軒", role: "student", squad: "main", player_number: 7 },
  { id: "stu-8", email: "player8@hksapid-ttc.demo", full_name: "鄭宇軒", role: "student", squad: "main", player_number: 8 },
  { id: "stu-9", email: "player9@hksapid-ttc.demo", full_name: "何思穎", role: "student", squad: "main", player_number: 9 },
  { id: "stu-10", email: "player10@hksapid-ttc.demo", full_name: "劉文傑", role: "student", squad: "main", player_number: 10 },
  { id: "stu-11", email: "player11@hksapid-ttc.demo", full_name: "蔡家俊", role: "student", squad: "reserve", player_number: 11 },
  { id: "stu-12", email: "player12@hksapid-ttc.demo", full_name: "許心怡", role: "student", squad: "reserve", player_number: 12 },
  { id: "stu-13", email: "player13@hksapid-ttc.demo", full_name: "楊浩然", role: "student", squad: "reserve", player_number: 13 },
  { id: "stu-14", email: "player14@hksapid-ttc.demo", full_name: "郭芷晴", role: "student", squad: "reserve", player_number: 14 },
  { id: "stu-15", email: "player15@hksapid-ttc.demo", full_name: "馬天樂", role: "student", squad: "reserve", player_number: 15 },
  { id: "stu-16", email: "player16@hksapid-ttc.demo", full_name: "羅偉文", role: "student", squad: "reserve", player_number: 16 },
  { id: "stu-17", email: "player17@hksapid-ttc.demo", full_name: "鄧詩琪", role: "student", squad: "reserve", player_number: 17 },
  { id: "stu-18", email: "player18@hksapid-ttc.demo", full_name: "曾健文", role: "student", squad: "reserve", player_number: 18 },
];

export const INITIAL_DEMO_STORE: DemoStore = {
  profiles: INITIAL_DEMO_PROFILES,
  sessions: [
    {
      id: "sess-upcoming",
      title: "C隊常規訓練 (星期二)",
      session_date: formatDate(0),
      start_time: "18:00",
      end_time: "20:00",
      venue: "歌和老街乒乓球中心一樓",
      coaches: "梁金祐、李華基",
      remarks: "請準時到達並帶備隊衣及水樽",
    },
    {
      id: "sess-next",
      title: "C隊常規訓練 (星期四)",
      session_date: formatDate(2),
      start_time: "18:00",
      end_time: "20:00",
      venue: "何文田體育館乒乓球場",
      coaches: "鍾穎康、賴威儀",
      remarks: "多球訓練及雙打配合",
    },
    {
      id: "sess-past-1",
      title: "C隊常規訓練 (上週四)",
      session_date: formatDate(-3),
      start_time: "18:00",
      end_time: "20:00",
      venue: "何文田體育館乒乓球場",
      coaches: "鍾穎康、賴威儀",
      remarks: "",
    },
    {
      id: "sess-past-2",
      title: "C隊常規訓練 (上週二)",
      session_date: formatDate(-5),
      start_time: "18:00",
      end_time: "20:00",
      venue: "歌和老街乒乓球中心一樓",
      coaches: "梁金祐、李華基",
      remarks: "",
    },
  ],
  attendance: [
    { id: "att-1", session_id: "sess-past-1", student_id: "stu-1", status: "present", updated_at: new Date().toISOString() },
    { id: "att-2", session_id: "sess-past-1", student_id: "stu-2", status: "present", updated_at: new Date().toISOString() },
    { id: "att-3", session_id: "sess-past-1", student_id: "stu-3", status: "late", eta_time: "18:20", reason: "交通擠塞", updated_at: new Date().toISOString() },
    { id: "att-4", session_id: "sess-past-2", student_id: "stu-1", status: "present", updated_at: new Date().toISOString() },
    { id: "att-5", session_id: "sess-past-2", student_id: "stu-2", status: "leave", reason: "學校活動", updated_at: new Date().toISOString() },
  ],
  leaves: [
    {
      id: "lv-1",
      student_id: "stu-1",
      session_id: "sess-next",
      leave_date: formatDate(2),
      reason: "覆診",
      status: "pending",
      created_at: new Date().toISOString(),
    },
    {
      id: "lv-2",
      student_id: "stu-2",
      session_id: "sess-past-2",
      leave_date: formatDate(-5),
      reason: "學校活動",
      status: "approved",
      reviewed_by: "coach-1",
      created_at: new Date().toISOString(),
    },
  ],
  lates: [
    {
      id: "lt-1",
      student_id: "stu-3",
      session_id: "sess-past-1",
      late_date: formatDate(-3),
      eta_time: "18:20",
      reason: "交通擠塞",
      created_at: new Date().toISOString(),
    },
  ],
  announcements: [
    {
      id: "ann-1",
      title_zh: "歡迎使用全新 C 隊綜合管理系統",
      title_en: "Welcome to the New Team C Management System",
      content_zh: "各位同學仔及家長，以後可以用個人帳號登入系統進行課堂簽到、請假及查看個人出席記錄！",
      content_en: "Athletes and parents can now sign in with personal accounts for attendance, leave requests, and records!",
      is_pinned: true,
      created_at: new Date().toISOString(),
    },
  ],
  currentUserId: "stu-1",
};
