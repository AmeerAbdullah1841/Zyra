import type {
  ActionCenterResponse,
  StudentSummary,
  Task,
  TaskStatus,
} from "./types";

const API_BASE = "/api";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message =
      typeof body.error === "string" ? body.error : "Request failed";
    throw new Error(message);
  }
  return response.json() as Promise<T>;
}

export async function fetchStudents(): Promise<StudentSummary[]> {
  const response = await fetch(`${API_BASE}/students`);
  return handleResponse<StudentSummary[]>(response);
}

export async function fetchActionCenter(
  studentId: string
): Promise<ActionCenterResponse> {
  const response = await fetch(
    `${API_BASE}/students/${studentId}/action-center`
  );
  return handleResponse<ActionCenterResponse>(response);
}

export async function updateTaskStatus(
  taskId: string,
  status: TaskStatus
): Promise<Task> {
  const response = await fetch(`${API_BASE}/tasks/${taskId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  return handleResponse<Task>(response);
}
