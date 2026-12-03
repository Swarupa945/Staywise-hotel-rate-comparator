import { TestWorkflowEnvironment } from "@temporalio/testing";
import { Worker } from "@temporalio/worker";
import type { SearchInput, HotelOffer } from "../src/types";
import { hotelSearchWorkflow } from "../src/workflows/hotelWorkflow";

const input: SearchInput = { city: "Guwahati", checkIn: "2026-12-10", checkOut: "2026-12-12" };

describe("hotelSearchWorkflow", () => {
  let env: TestWorkflowEnvironment;

  beforeAll(async () => {
    env = await TestWorkflowEnvironment.createTimeSkipping();
  });

  afterAll(async () => {
    await env.teardown();
  });

  async function execute(a: () => Promise<HotelOffer[]>, b: () => Promise<HotelOffer[]>) {
    const worker = await Worker.create({
      connection: env.nativeConnection,
      taskQueue: `test-${Math.random()}`,
      workflowsPath: require.resolve("../src/workflows/hotelWorkflow"),
      activities: { fetchSupplierA: a, fetchSupplierB: b }
    });
    return worker.runUntil(async () => {
      const handle = await env.client.workflow.start(hotelSearchWorkflow, {
        taskQueue: worker.options.taskQueue,
        workflowId: `test-${Date.now()}-${Math.random()}`,
        args: [input]
      });
      return handle.result();
    });
  }

  const offer = (supplier: "Supplier A" | "Supplier B", price: number, hotelId = "h1"): HotelOffer => ({
    hotelId, name: `${supplier} Hotel`, price, supplier
  });

  test("returns Supplier A when A is cheaper", async () => {
    const result = await execute(async () => [offer("Supplier A", 100)], async () => [offer("Supplier B", 120)]);
    expect(result.hotel?.supplier).toBe("Supplier A");
  });

  test("returns Supplier B when B is cheaper", async () => {
    const result = await execute(async () => [offer("Supplier A", 150)], async () => [offer("Supplier B", 90)]);
    expect(result.hotel?.supplier).toBe("Supplier B");
  });

  test("breaks equal-price ties in favor of Supplier A", async () => {
    const result = await execute(async () => [offer("Supplier A", 100)], async () => [offer("Supplier B", 100)]);
    expect(result.hotel?.supplier).toBe("Supplier A");
  });

  test("uses B when A fails", async () => {
    const result = await execute(async () => { throw new Error("A down"); }, async () => [offer("Supplier B", 80)]);
    expect(result.hotel?.supplier).toBe("Supplier B");
  });

  test("throws when both suppliers fail", async () => {
    await expect(execute(async () => { throw new Error("A down"); }, async () => { throw new Error("B down"); }))
      .rejects.toThrow();
  });

  test("uses the available supplier when the other is empty", async () => {
    const result = await execute(async () => [], async () => [offer("Supplier B", 80)]);
    expect(result.hotel?.supplier).toBe("Supplier B");
  });

  test("returns No hotels found when both are empty", async () => {
    const result = await execute(async () => [], async () => []);
    expect(result).toEqual({ hotel: null, message: "No hotels found" });
  });

  test("uses the fast supplier when the other exceeds its activity budget", async () => {
    const result = await execute(
      async () => new Promise<HotelOffer[]>((resolve) => setTimeout(() => resolve([offer("Supplier A", 50)]), 7000)),
      async () => [offer("Supplier B", 100)]
    );
    expect(result.hotel?.supplier).toBe("Supplier B");
  }, 15000);

  test("retries a supplier that fails twice before succeeding", async () => {
    let attempts = 0;
    const result = await execute(async () => {
      attempts += 1;
      if (attempts < 3) throw new Error("temporary");
      return [offer("Supplier A", 70)];
    }, async () => [offer("Supplier B", 90)]);
    expect(attempts).toBe(3);
    expect(result.hotel?.supplier).toBe("Supplier A");
  });

  test("workflow can be cancelled", async () => {
    const taskQueue = `cancel-${Date.now()}`;
    const worker = await Worker.create({
      connection: env.nativeConnection,
      taskQueue,
      workflowsPath: require.resolve("../src/workflows/hotelWorkflow"),
      activities: {
        fetchSupplierA: async () => new Promise<HotelOffer[]>((resolve) => setTimeout(() => resolve([]), 10000)),
        fetchSupplierB: async () => new Promise<HotelOffer[]>((resolve) => setTimeout(() => resolve([]), 10000))
      }
    });
    await worker.runUntil(async () => {
      const handle = await env.client.workflow.start(hotelSearchWorkflow, {
        taskQueue, workflowId: `cancel-${Date.now()}`, args: [input]
      });
      await handle.cancel();
      await expect(handle.result()).rejects.toThrow();
    });
  }, 15000);
});
