import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { DemoStore, INITIAL_DEMO_STORE } from "@/lib/demo-data";
import {
  Announcement,
  AttendanceRecord,
  AttendanceStatus,
  LateNotification,
  LeaveRequest,
  LeaveStatus,
  SquadType,
  TrainingSession,
  UserProfile,
} from "@/types";

const DEMO_STORAGE_KEY = "hksapid_ttc_demo_v1";

function loadDemoStore(): DemoStore {
  if (typeof window === "undefined") return INITIAL_DEMO_STORE;
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(INITIAL_DEMO_STORE));
      return INITIAL_DEMO_STORE;
    }
    return JSON.parse(raw) as DemoStore;
  } catch {
    return INITIAL_DEMO_STORE;
  }
}

function saveDemoStore(store: DemoStore): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(store));
}

export const dataService = {
  isDemo(): boolean {
    return !isSupabaseConfigured();
  },

  // --- Auth & Profiles ---
  async getCurrentProfile(): Promise<UserProfile | null> {
    if (!isSupabaseConfigured()) {
      const store = loadDemoStore();
      if (!store.currentUserId) return null;
      return store.profiles.find((p) => p.id === store.currentUserId) ?? null;
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();
    return (data as UserProfile) ?? null;
  },

  async demoSwitchUser(userId: string | null): Promise<UserProfile | null> {
    const store = loadDemoStore();
    store.currentUserId = userId;
    saveDemoStore(store);
    if (!userId) return null;
    return store.profiles.find((p) => p.id === userId) ?? null;
  },

  async signInWithEmail(email: string, password: string): Promise<{ error?: string }> {
    if (!isSupabaseConfigured()) {
      const store = loadDemoStore();
      const found = store.profiles.find(
        (p) => p.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (!found) return { error: "找不到此電郵帳號 (Demo)" };
      store.currentUserId = found.id;
      saveDemoStore(store);
      return {};
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? { error: error.message } : {};
  },

  async registerAccount(input: {
    email: string;
    password: string;
    full_name: string;
    squad: SquadType;
    player_number: number | null;
    phone?: string;
  }): Promise<{ error?: string }> {
    if (!isSupabaseConfigured()) {
      const store = loadDemoStore();
      const newProfile: UserProfile = {
        id: `stu-${Date.now()}`,
        email: input.email.trim(),
        full_name: input.full_name.trim(),
        role: input.squad === "coach" ? "coach" : "student",
        squad: input.squad,
        player_number: input.player_number,
        phone: input.phone || null,
        created_at: new Date().toISOString(),
      };
      store.profiles.push(newProfile);
      store.currentUserId = newProfile.id;
      saveDemoStore(store);
      return {};
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email: input.email.trim(),
      password: input.password,
      options: {
        data: {
          full_name: input.full_name.trim(),
          role: input.squad === "coach" ? "coach" : "student",
          squad: input.squad,
          player_number: input.player_number ? String(input.player_number) : "",
          phone: input.phone || "",
        },
      },
    });
    return error ? { error: error.message } : {};
  },

  async signOut(): Promise<void> {
    if (!isSupabaseConfigured()) {
      const store = loadDemoStore();
      store.currentUserId = null;
      saveDemoStore(store);
      return;
    }
    const supabase = createClient();
    await supabase.auth.signOut();
  },

  async listProfiles(): Promise<UserProfile[]> {
    if (!isSupabaseConfigured()) {
      return [...loadDemoStore().profiles].sort(
        (a, b) => (a.player_number ?? 999) - (b.player_number ?? 999)
      );
    }
    const supabase = createClient();
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .order("player_number", { ascending: true, nullsFirst: false });
    return (data as UserProfile[]) ?? [];
  },

  async updateProfileSquad(
    profileId: string,
    updates: Partial<Pick<UserProfile, "squad" | "player_number" | "role" | "full_name">>
  ): Promise<void> {
    if (!isSupabaseConfigured()) {
      const store = loadDemoStore();
      const idx = store.profiles.findIndex((p) => p.id === profileId);
      if (idx !== -1) {
        store.profiles[idx] = { ...store.profiles[idx], ...updates };
        saveDemoStore(store);
      }
      return;
    }
    const supabase = createClient();
    await supabase.from("profiles").update(updates).eq("id", profileId);
  },

  // --- Sessions ---
  async listSessions(): Promise<TrainingSession[]> {
    if (!isSupabaseConfigured()) {
      return [...loadDemoStore().sessions].sort((a, b) =>
        b.session_date.localeCompare(a.session_date)
      );
    }
    const supabase = createClient();
    const { data } = await supabase
      .from("training_sessions")
      .select("*")
      .order("session_date", { ascending: false });
    return (data as TrainingSession[]) ?? [];
  },

  async createSession(
    input: Omit<TrainingSession, "id" | "created_at">
  ): Promise<TrainingSession | null> {
    if (!isSupabaseConfigured()) {
      const store = loadDemoStore();
      const created: TrainingSession = {
        ...input,
        id: `sess-${Date.now()}`,
        created_at: new Date().toISOString(),
      };
      store.sessions.unshift(created);
      saveDemoStore(store);
      return created;
    }
    const supabase = createClient();
    const { data } = await supabase
      .from("training_sessions")
      .insert(input)
      .select()
      .single();
    return (data as TrainingSession) ?? null;
  },

  // --- Attendance ---
  async listAttendance(studentId?: string): Promise<AttendanceRecord[]> {
    if (!isSupabaseConfigured()) {
      const all = loadDemoStore().attendance;
      return studentId ? all.filter((a) => a.student_id === studentId) : all;
    }
    const supabase = createClient();
    let query = supabase.from("attendance_records").select("*");
    if (studentId) query = query.eq("student_id", studentId);
    const { data } = await query;
    return (data as AttendanceRecord[]) ?? [];
  },

  async upsertAttendance(input: {
    session_id: string;
    student_id: string;
    status: AttendanceStatus;
    eta_time?: string | null;
    reason?: string | null;
    recorded_by?: string | null;
  }): Promise<void> {
    if (!isSupabaseConfigured()) {
      const store = loadDemoStore();
      const idx = store.attendance.findIndex(
        (a) => a.session_id === input.session_id && a.student_id === input.student_id
      );
      const record: AttendanceRecord = {
        id: idx !== -1 ? store.attendance[idx].id : `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        session_id: input.session_id,
        student_id: input.student_id,
        status: input.status,
        eta_time: input.eta_time ?? null,
        reason: input.reason ?? null,
        recorded_by: input.recorded_by ?? null,
        updated_at: new Date().toISOString(),
      };
      if (idx !== -1) store.attendance[idx] = record;
      else store.attendance.push(record);
      saveDemoStore(store);
      return;
    }
    const supabase = createClient();
    await supabase.from("attendance_records").upsert(
      {
        session_id: input.session_id,
        student_id: input.student_id,
        status: input.status,
        eta_time: input.eta_time ?? null,
        reason: input.reason ?? null,
        recorded_by: input.recorded_by ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "session_id,student_id" }
    );
  },

  // --- Leave Requests ---
  async listLeaveRequests(studentId?: string): Promise<LeaveRequest[]> {
    if (!isSupabaseConfigured()) {
      const all = loadDemoStore().leaves;
      const filtered = studentId ? all.filter((l) => l.student_id === studentId) : all;
      return [...filtered].sort((a, b) => b.created_at.localeCompare(a.created_at));
    }
    const supabase = createClient();
    let query = supabase
      .from("leave_requests")
      .select("*")
      .order("created_at", { ascending: false });
    if (studentId) query = query.eq("student_id", studentId);
    const { data } = await query;
    return (data as LeaveRequest[]) ?? [];
  },

  async createLeaveRequest(input: {
    student_id: string;
    session_id?: string | null;
    leave_date: string;
    reason: string;
  }): Promise<void> {
    if (!isSupabaseConfigured()) {
      const store = loadDemoStore();
      store.leaves.unshift({
        id: `lv-${Date.now()}`,
        student_id: input.student_id,
        session_id: input.session_id ?? null,
        leave_date: input.leave_date,
        reason: input.reason,
        status: "pending",
        created_at: new Date().toISOString(),
      });
      saveDemoStore(store);
      return;
    }
    const supabase = createClient();
    await supabase.from("leave_requests").insert({
      student_id: input.student_id,
      session_id: input.session_id || null,
      leave_date: input.leave_date,
      reason: input.reason,
    });
  },

  async reviewLeaveRequest(
    leaveId: string,
    status: LeaveStatus,
    reviewedBy: string
  ): Promise<void> {
    if (!isSupabaseConfigured()) {
      const store = loadDemoStore();
      const idx = store.leaves.findIndex((l) => l.id === leaveId);
      if (idx !== -1) {
        store.leaves[idx] = {
          ...store.leaves[idx],
          status,
          reviewed_by: reviewedBy,
        };
        // If approved and linked to a session, also mark attendance as leave
        const lv = store.leaves[idx];
        if (status === "approved" && lv.session_id) {
          await this.upsertAttendance({
            session_id: lv.session_id,
            student_id: lv.student_id,
            status: "leave",
            reason: lv.reason,
            recorded_by: reviewedBy,
          });
        }
        saveDemoStore(store);
      }
      return;
    }
    const supabase = createClient();
    const { data: updated } = await supabase
      .from("leave_requests")
      .update({ status, reviewed_by: reviewedBy })
      .eq("id", leaveId)
      .select()
      .single();
    if (status === "approved" && updated?.session_id) {
      await this.upsertAttendance({
        session_id: updated.session_id,
        student_id: updated.student_id,
        status: "leave",
        reason: updated.reason,
        recorded_by: reviewedBy,
      });
    }
  },

  // --- Late Notifications ---
  async listLateNotifications(studentId?: string): Promise<LateNotification[]> {
    if (!isSupabaseConfigured()) {
      const all = loadDemoStore().lates;
      const filtered = studentId ? all.filter((l) => l.student_id === studentId) : all;
      return [...filtered].sort((a, b) => b.created_at.localeCompare(a.created_at));
    }
    const supabase = createClient();
    let query = supabase
      .from("late_notifications")
      .select("*")
      .order("created_at", { ascending: false });
    if (studentId) query = query.eq("student_id", studentId);
    const { data } = await query;
    return (data as LateNotification[]) ?? [];
  },

  async createLateNotification(input: {
    student_id: string;
    session_id?: string | null;
    late_date: string;
    eta_time: string;
    reason: string;
  }): Promise<void> {
    if (!isSupabaseConfigured()) {
      const store = loadDemoStore();
      store.lates.unshift({
        id: `lt-${Date.now()}`,
        student_id: input.student_id,
        session_id: input.session_id ?? null,
        late_date: input.late_date,
        eta_time: input.eta_time,
        reason: input.reason,
        created_at: new Date().toISOString(),
      });
      saveDemoStore(store);
      return;
    }
    const supabase = createClient();
    await supabase.from("late_notifications").insert({
      student_id: input.student_id,
      session_id: input.session_id || null,
      late_date: input.late_date,
      eta_time: input.eta_time,
      reason: input.reason,
    });
  },

  // --- Announcements ---
  async listAnnouncements(): Promise<Announcement[]> {
    if (!isSupabaseConfigured()) {
      return [...loadDemoStore().announcements].sort((a, b) => {
        if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
        return b.created_at.localeCompare(a.created_at);
      });
    }
    const supabase = createClient();
    const { data } = await supabase
      .from("announcements")
      .select("*")
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false });
    return (data as Announcement[]) ?? [];
  },

  async createAnnouncement(
    input: Omit<Announcement, "id" | "created_at">
  ): Promise<void> {
    if (!isSupabaseConfigured()) {
      const store = loadDemoStore();
      store.announcements.unshift({
        ...input,
        id: `ann-${Date.now()}`,
        created_at: new Date().toISOString(),
      });
      saveDemoStore(store);
      return;
    }
    const supabase = createClient();
    await supabase.from("announcements").insert(input);
  },

  async deleteAnnouncement(id: string): Promise<void> {
    if (!isSupabaseConfigured()) {
      const store = loadDemoStore();
      store.announcements = store.announcements.filter((a) => a.id !== id);
      saveDemoStore(store);
      return;
    }
    const supabase = createClient();
    await supabase.from("announcements").delete().eq("id", id);
  },
};
