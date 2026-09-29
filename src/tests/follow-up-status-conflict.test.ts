import { describe, expect, it, vi } from "vitest";

import { updateFollowUpStatus } from "@/repositories/followUpRepository";

describe("follow-up status concurrency", () => {
  it("adds the expected pending status to the database predicate", async () => {
    const updateMany = vi.fn().mockResolvedValue({ count: 0 });
    const client = { followUp: { updateMany } } as never;

    const result = await updateFollowUpStatus(
      client,
      "follow-up-1",
      "PENDING",
      "COMPLETED",
      new Date("2026-09-21T20:00:00.000Z"),
    );

    expect(result.count).toBe(0);
    expect(updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: "follow-up-1", status: "PENDING" },
    }));
  });
});
