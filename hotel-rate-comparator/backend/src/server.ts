import "dotenv/config";
import express from "express";
import cors from "cors";
import { Connection, Client } from "@temporalio/client";
import { randomUUID } from "node:crypto";
import { registerMockSupplierRoutes } from "./suppliers/mockSuppliers";
import type { SearchInput } from "./types";

const app = express();
app.use(cors({ origin: ["http://localhost:5173", "http://localhost:5174"] }));
app.use(express.json());
registerMockSupplierRoutes(app);

const port = Number(process.env.PORT ?? 4000);
const address = process.env.TEMPORAL_ADDRESS ?? "localhost:7233";
const taskQueue = process.env.TEMPORAL_TASK_QUEUE ?? "hotel-search-queue";

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.post("/api/search-hotels", async (req, res) => {
  const { city, checkIn, checkOut } = req.body as Partial<SearchInput>;
  if (!city?.trim() || !checkIn || !checkOut) {
    res.status(400).json({ error: "City, check-in date and check-out date are required." });
    return;
  }
  if (Number.isNaN(Date.parse(checkIn)) || Number.isNaN(Date.parse(checkOut)) ||
      Date.parse(checkOut) <= Date.parse(checkIn)) {
    res.status(400).json({ error: "Please provide valid dates. Check-out must be after check-in." });
    return;
  }

  let handle: Awaited<ReturnType<Client["workflow"]["start"]>> | undefined;
  let client: Client | undefined;
  let disconnected = false;

  const onAborted = () => {
    disconnected = true;
    void handle?.cancel().catch(() => undefined);
  };
  req.once("aborted", onAborted);

  try {
    const connection = await Connection.connect({ address });
    client = new Client({
      connection,
      namespace: process.env.TEMPORAL_NAMESPACE ?? "default"
    });
    const workflowId = `hotel-search-${randomUUID()}`;
    handle = await client.workflow.start("hotelSearchWorkflow", {
      taskQueue,
      workflowId,
      args: [{ city: city.trim(), checkIn, checkOut }]
    });

    if (disconnected) {
      await handle.cancel();
      return;
    }

    const result = await handle.result();
    if (disconnected || res.destroyed) return;
    if (!result.hotel) {
      res.status(404).json({ error: result.message ?? "No hotels found" });
      return;
    }
    res.json(result);
  } catch (error) {
    if (disconnected || res.destroyed) return;
    const message = error instanceof Error ? error.message : "Hotel search failed";
    res.status(502).json({ error: message });
  } finally {
    req.off("aborted", onAborted);
    if (client) await client.connection.close();
  }
});

app.listen(port, () => {
  console.log(`Hotel comparator API listening on http://localhost:${port}`);
});
