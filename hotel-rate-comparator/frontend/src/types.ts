export interface HotelOffer {
  hotelId: string;
  name: string;
  price: number;
  supplier: "Supplier A" | "Supplier B";
}

export interface SearchResponse {
  hotel: HotelOffer | null;
  message?: string;
}
