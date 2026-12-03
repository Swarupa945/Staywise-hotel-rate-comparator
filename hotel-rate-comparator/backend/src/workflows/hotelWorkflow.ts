import { proxyActivities, CancellationScope, isCancellation } from "@temporalio/workflow";
import type * as activities from "../activities/supplierActivities";
import type { SearchInput, HotelOffer, SearchResult } from "../types";

const { fetchSupplierA, fetchSupplierB } = proxyActivities<typeof activities>({
  // Each supplier has a five-second total activity budget.
  scheduleToCloseTimeout: "5 seconds",
  startToCloseTimeout: "5 seconds",
  retry: {
    initialInterval: "200 milliseconds",
    backoffCoefficient: 2,
    maximumInterval: "1 second",
    maximumAttempts: 3
  }
});

function chooseCheapest(a: HotelOffer[], b: HotelOffer[]): SearchResult {
  const offers = [...a, ...b];
  if (offers.length === 0) return { hotel: null, message: "No hotels found" };

  // Stable tie-break: Supplier A wins equal-price comparisons.
  offers.sort((left, right) =>
    left.price - right.price ||
    (left.supplier === right.supplier ? 0 : left.supplier === "Supplier A" ? -1 : 1) ||
    left.hotelId.localeCompare(right.hotelId)
  );
  return { hotel: offers[0] };
}

export async function hotelSearchWorkflow(input: SearchInput): Promise<SearchResult> {
  const results = await Promise.allSettled([
    CancellationScope.cancellable(() => fetchSupplierA(input)),
    CancellationScope.cancellable(() => fetchSupplierB(input))
  ]);

  const a = results[0].status === "fulfilled" ? results[0].value : [];
  const b = results[1].status === "fulfilled" ? results[1].value : [];

  if (results.every((result) => result.status === "rejected")) {
    const errors = results.map((result) =>
      result.status === "rejected" ? String(result.reason) : ""
    );
    throw new Error(`Both suppliers failed: ${errors.join(" | ")}`);
  }

  return chooseCheapest(a, b);
}
