import { create } from "zustand";
import { ReviewService } from "@/services/review";
import { request } from "@/lib/request";

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  user: { name: string | null } | null;
  product?: { name: string | null } | null;
}

interface ReviewStore {
  reviews: Review[];
  isLoading: boolean;
  currentProductId: string | null;
  fetchReviews: (productId: string) => Promise<void>;
  submitReview: (data: { productId: string; orderId: string; rating: number; comment: string }) => Promise<void>;
}

export const useReviewStore = create<ReviewStore>((set, get) => ({
  reviews: [],
  isLoading: false,
  currentProductId: null,

  fetchReviews: async (productId) => {
    if (get().currentProductId === productId) return;
    set({ isLoading: true, currentProductId: productId, reviews: [] });
    try {
      const res = await request(`/api/reviews?productId=${productId}`);
      if (!res.ok) throw new Error("Failed to fetch reviews");
      const reviews = await res.json();
      if (get().currentProductId === productId) set({ reviews, isLoading: false });
    } catch {
      // Forget the product so the next visit retries.
      if (get().currentProductId === productId) set({ isLoading: false, currentProductId: null });
    }
  },

  submitReview: async (data) => {
    await ReviewService.submitReview(data);
    // refetch reviews for this product
    set({ currentProductId: null });
    await get().fetchReviews(data.productId);
  },
}));
