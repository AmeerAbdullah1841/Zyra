import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Badge } from "../components/Badge";
import { TaskList } from "../components/TaskList";
import type { Task } from "../types";

describe("Badge", () => {
  it("renders urgency, priority, and status labels", () => {
    const { rerender } = render(<Badge variant="high" type="urgency" />);
    expect(screen.getByText("High")).toBeInTheDocument();

    rerender(<Badge variant="urgent" type="priority" />);
    expect(screen.getByText("Urgent")).toBeInTheDocument();

    rerender(<Badge variant="todo" type="status" />);
    expect(screen.getByText("To Do")).toBeInTheDocument();
  });
});

describe("TaskList", () => {
  const sampleTasks: Task[] = [
    {
      id: "tsk_001",
      studentId: "stu_001",
      title: "Submit FAFSA application",
      description: "Deadline is approaching.",
      status: "todo",
      priority: "urgent",
      dueDate: "2026-06-05",
      createdAt: "2026-05-13T14:00:00Z",
      updatedAt: "2026-05-13T14:00:00Z",
    },
  ];

  it("calls onStatusChange when a task status is updated", async () => {
    const user = userEvent.setup();
    const onStatusChange = vi.fn();

    render(
      <TaskList
        tasks={sampleTasks}
        updatingTaskId={null}
        onStatusChange={onStatusChange}
      />
    );

    await user.selectOptions(
      screen.getByLabelText("Update status for Submit FAFSA application"),
      "in_progress"
    );

    expect(onStatusChange).toHaveBeenCalledWith("tsk_001", "in_progress");
  });
});
