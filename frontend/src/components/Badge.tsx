import type {
  EnrollmentStatus,
  TaskPriority,
  TaskStatus,
  UrgencyLevel,
} from "../types";

type BadgeVariant =
  | UrgencyLevel
  | TaskPriority
  | TaskStatus
  | EnrollmentStatus;

const LABELS: Record<BadgeVariant, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
  todo: "To Do",
  in_progress: "In Progress",
  completed: "Completed",
  at_risk: "At Risk",
  active: "Active",
};

interface BadgeProps {
  variant: BadgeVariant;
  type?: "urgency" | "priority" | "status" | "enrollment";
}

export function Badge({ variant, type = "urgency" }: BadgeProps) {
  return (
    <span className={`badge badge--${type} badge--${variant}`}>
      {LABELS[variant]}
    </span>
  );
}
