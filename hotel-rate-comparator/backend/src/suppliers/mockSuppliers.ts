import type { Express, Request, Response } from "express";
import type { HotelOffer } from "../types";

const failureCounts = new Map<string, number>();

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new Error("Request aborted"));
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new Error("Request aborted"));
    }, { once: true });
  });
}

export function registerMockSupplierRoutes(app: Express): void {
  const register = (supplier: "A" | "B") => {
    app.get(`/supplier${supplier}/hotels`, async (req: Request, res: Response) => {
      const key = `${supplier}:${String(req.query.city ?? "")}`;
      const mode = String(req.query.mode ?? "success");
      const delayMs = mode === "timeout" ? 8000 : Math.max(0, Number(req.query.delayMs ?? 150));
      const failures = Math.max(0, Number(req.query.failures ?? 0));
      const seen = failureCounts.get(key) ?? 0;

      try {
        await wait(delayMs);
        if (mode === "error" || seen < failures) {
          failureCounts.set(key, seen + 1);
          res.status(500).json({ error: `Supplier ${supplier} temporary error` });
          return;
        }
        if (mode === "empty") {
          res.json({ hotels: [] });
          return;
        }

        const hotels: HotelOffer[] = supplier === "A"
          ? [
              { hotelId: "hotel-101", name: "Demo Grand Hotel", price: 4200, supplier: "Supplier A" },
              { hotelId: "hotel-102", name: "River View Inn", price: 5100, supplier: "Supplier A" }
            ]
          : [
              { hotelId: "hotel-201", name: "City Comfort Suites", price: 3900, supplier: "Supplier B" },
              { hotelId: "hotel-202", name: "Airport Residency", price: 5600, supplier: "Supplier B" }
            ];
        res.json({ hotels });
      } catch {
        if (!res.headersSent) res.status(503).json({ error: "Supplier request interrupted" });
      }
    });
  };

  register("A");
  register("B");
}
