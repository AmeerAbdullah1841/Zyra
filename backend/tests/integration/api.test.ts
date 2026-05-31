import request from "supertest";
import { afterEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app";
import { resetMockData } from "../../src/data/mockData";

describe("Action Center API integration", () => {
  const app = createApp();

  afterEach(() => {
    resetMockData();
  });

  it("returns aggregated action center data with request ID header", async () => {
    const response = await request(app)
      .get("/students/stu_001/action-center")
      .expect(200);

    expect(response.headers["x-request-id"]).toBeDefined();
    expect(response.body.student.name).toBe("Maya Patel");
    expect(response.body.unreadMessagesCount).toBe(2);
    expect(response.body.urgencyLevel).toBe("high");
    expect(response.body.tasks).toHaveLength(5);
    expect(response.body.priorities[0]).toBe("Submit FAFSA application");
  });

  it("updates task status and returns updated task with request ID on errors", async () => {
    const updateResponse = await request(app)
      .patch("/tasks/tsk_001/status")
      .send({ status: "in_progress" })
      .expect(200);

    expect(updateResponse.body.status).toBe("in_progress");
    expect(updateResponse.body.updatedAt).toBeDefined();

    const invalidResponse = await request(app)
      .patch("/tasks/tsk_001/status")
      .send({ status: "invalid" })
      .expect(400);

    expect(invalidResponse.body.error).toContain("Invalid status");
    expect(invalidResponse.body.requestId).toBe(
      invalidResponse.headers["x-request-id"]
    );
  });

  it("returns 404 with request ID for unknown student and task", async () => {
    const studentResponse = await request(app)
      .get("/students/stu_999/action-center")
      .expect(404);

    expect(studentResponse.body.error).toBe("Student not found");
    expect(studentResponse.body.requestId).toBeDefined();

    const taskResponse = await request(app)
      .patch("/tasks/tsk_999/status")
      .send({ status: "completed" })
      .expect(404);

    expect(taskResponse.body.error).toBe("Task not found");
    expect(taskResponse.body.requestId).toBeDefined();
  });

  it("propagates a custom request ID when provided", async () => {
    const customRequestId = "test-request-id-12345";

    const response = await request(app)
      .get("/health")
      .set("X-Request-Id", customRequestId)
      .expect(200);

    expect(response.headers["x-request-id"]).toBe(customRequestId);
  });
});
