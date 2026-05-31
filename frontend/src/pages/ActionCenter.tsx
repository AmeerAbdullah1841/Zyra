import { useCallback, useEffect, useState } from "react";
import {
  fetchActionCenter,
  fetchStudents,
  updateTaskStatus,
} from "../api";
import { StudentProfile } from "../components/StudentProfile";
import { TaskList } from "../components/TaskList";
import { Badge } from "../components/Badge";
import type {
  ActionCenterResponse,
  StudentSummary,
  TaskStatus,
} from "../types";

export function ActionCenter() {
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [actionCenter, setActionCenter] = useState<ActionCenterResponse | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);

  useEffect(() => {
    fetchStudents()
      .then((data) => {
        setStudents(data);
        if (data.length > 0) {
          setSelectedStudentId(data[0].id);
        }
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedStudentId) return;

    setLoading(true);
    setError(null);

    fetchActionCenter(selectedStudentId)
      .then(setActionCenter)
      .catch((err: Error) => {
        setActionCenter(null);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [selectedStudentId]);

  const handleStatusChange = useCallback(
    async (taskId: string, status: TaskStatus) => {
      setUpdatingTaskId(taskId);
      setError(null);

      try {
        const updatedTask = await updateTaskStatus(taskId, status);
        setActionCenter((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            tasks: prev.tasks.map((task) =>
              task.id === taskId ? updatedTask : task
            ),
          };
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update task");
      } finally {
        setUpdatingTaskId(null);
      }
    },
    []
  );

  if (loading && !actionCenter) {
    return (
      <div className="state-container">
        <div className="spinner" aria-label="Loading" />
        <p>Loading action center...</p>
      </div>
    );
  }

  if (error && !actionCenter) {
    return (
      <div className="state-container state-error">
        <p className="error-title">Unable to load action center</p>
        <p>{error}</p>
        <button
          type="button"
          onClick={() => {
            if (selectedStudentId) {
              setLoading(true);
              fetchActionCenter(selectedStudentId)
                .then(setActionCenter)
                .catch((err: Error) => setError(err.message))
                .finally(() => setLoading(false));
            }
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="action-center">
      <header className="page-header">
        <div>
          <h1>Student Action Center</h1>
          <p className="subtitle">
            Review priorities, tasks, and messages at a glance
          </p>
        </div>

        <div className="student-selector">
          <label htmlFor="student-select">Select student</label>
          <select
            id="student-select"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
          >
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name} (Grade {student.grade})
              </option>
            ))}
          </select>
        </div>
      </header>

      {error && (
        <div className="inline-error" role="alert">
          {error}
        </div>
      )}

      {loading && actionCenter && (
        <div className="loading-overlay">Refreshing...</div>
      )}

      {actionCenter && (
        <div className="dashboard-grid">
          <aside className="sidebar-stats">
            <div className="stat-card">
              <span className="stat-label">Urgency</span>
              <Badge variant={actionCenter.urgencyLevel} type="urgency" />
            </div>
            <div className="stat-card">
              <span className="stat-label">Unread Messages</span>
              <span className="stat-value">
                {actionCenter.unreadMessagesCount}
              </span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Open Tasks</span>
              <span className="stat-value">
                {
                  actionCenter.tasks.filter((t) => t.status !== "completed")
                    .length
                }
              </span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Urgent Tasks</span>
              <span className="stat-value">
                {
                  actionCenter.tasks.filter(
                    (t) =>
                      t.priority === "urgent" && t.status !== "completed"
                  ).length
                }
              </span>
            </div>
          </aside>

          <main className="main-content">
            <StudentProfile
              student={actionCenter.student}
              unreadMessagesCount={actionCenter.unreadMessagesCount}
              urgencyLevel={actionCenter.urgencyLevel}
              priorities={actionCenter.priorities}
            />
            <TaskList
              tasks={actionCenter.tasks}
              updatingTaskId={updatingTaskId}
              onStatusChange={handleStatusChange}
            />
          </main>
        </div>
      )}
    </div>
  );
}
