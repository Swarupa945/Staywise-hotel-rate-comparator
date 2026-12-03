import type { SearchResponse } from "./types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

export async function searchHotels(payload: {
  city: string;
  checkIn: string;
  checkOut: string;
}): Promise<SearchResponse> {
  const response = await fetch(`${API_URL}/api/search-hotels`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const data = await response.json() as SearchResponse & { error?: string };
  if (!response.ok) throw new Error(data.error ?? "Unable to search hotels.");
  return data;
}
