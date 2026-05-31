import { Badge } from "./Badge";
import type { EnrollmentStatus, Student } from "../types";

interface StudentProfileProps {
  student: Student;
  unreadMessagesCount: number;
  urgencyLevel: "low" | "medium" | "high";
  priorities: string[];
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function StudentProfile({
  student,
  unreadMessagesCount,
  urgencyLevel,
  priorities,
}: StudentProfileProps) {
  return (
    <section className="card profile-card">
      <div className="profile-header">
        <div className="avatar avatar--initials" aria-hidden="true">
          {getInitials(student.name)}
        </div>
        <div className="profile-info">
          <h2>{student.name}</h2>
          <p className="profile-meta">
            Grade {student.grade} · GPA {student.gpa.toFixed(1)} ·{" "}
            {student.email}
          </p>
          <div className="profile-badges">
            <Badge
              variant={student.enrollmentStatus as EnrollmentStatus}
              type="enrollment"
            />
            <Badge variant={urgencyLevel} type="urgency" />
            {unreadMessagesCount > 0 && (
              <span className="message-badge">
                {unreadMessagesCount} unread message
                {unreadMessagesCount !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        </div>
      </div>

      {priorities.length > 0 && (
        <div className="profile-section">
          <h3>Priorities</h3>
          <ul className="priority-list">
            {priorities.map((priority) => (
              <li key={priority}>{priority}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
