import { Context } from "@temporalio/activity";
import type { SearchInput, HotelOffer } from "../types";

const supplierBaseUrl = process.env.SUPPLIER_BASE_URL ?? "http://localhost:4000";

async function fetchSupplier(
  supplier: "A" | "B",
  input: SearchInput
): Promise<HotelOffer[]> {
  const controller = new AbortController();
  const cancellation = Context.current().cancellationSignal;
  const abort = () => controller.abort();
  cancellation.addEventListener("abort", abort, { once: true });

  try {
    const url = new URL(`/supplier${supplier}/hotels`, supplierBaseUrl);
    url.searchParams.set("city", input.city);
    url.searchParams.set("checkIn", input.checkIn);
    url.searchParams.set("checkOut", input.checkOut);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" }
    });
    if (!response.ok) throw new Error(`Supplier ${supplier} returned HTTP ${response.status}`);

    const data = await response.json() as { hotels?: HotelOffer[] };
    if (!Array.isArray(data.hotels)) throw new Error(`Supplier ${supplier} returned an invalid response`);
    return data.hotels.map((hotel) => ({
      ...hotel,
      supplier: supplier === "A" ? "Supplier A" : "Supplier B"
    }));
  } finally {
    cancellation.removeEventListener("abort", abort);
  }
}

export async function fetchSupplierA(input: SearchInput): Promise<HotelOffer[]> {
  return fetchSupplier("A", input);
}

export async function fetchSupplierB(input: SearchInput): Promise<HotelOffer[]> {
  return fetchSupplier("B", input);
}
