export type EnrollmentStatus = "at_risk" | "active";
export type TaskStatus = "todo" | "in_progress" | "completed";
export type TaskPriority = "urgent" | "high" | "medium" | "low";
export type UrgencyLevel = "low" | "medium" | "high";

export interface Student {
  id: string;
  name: string;
  email: string;
  grade: number;
  gpa: number;
  counselorId: string;
  enrollmentStatus: EnrollmentStatus;
}

export interface Task {
  id: string;
  studentId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActionCenterResponse {
  student: Student;
  tasks: Task[];
  unreadMessagesCount: number;
  urgencyLevel: UrgencyLevel;
  priorities: string[];
}

export interface StudentSummary {
  id: string;
  name: string;
  grade: number;
  enrollmentStatus: EnrollmentStatus;
}
