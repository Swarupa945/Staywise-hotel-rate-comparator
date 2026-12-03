export interface SearchInput {
  city: string;
  checkIn: string;
  checkOut: string;
}

export interface HotelOffer {
  hotelId: string;
  name: string;
  price: number;
  supplier: "Supplier A" | "Supplier B";
}

export interface SupplierResponse {
  hotels: HotelOffer[];
}

export interface SearchResult {
  hotel: HotelOffer | null;
  message?: string;
}
