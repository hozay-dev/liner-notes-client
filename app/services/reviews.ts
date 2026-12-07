import http from "./http";
import type { Review } from "../types";

export const findRecentReviews = async (limit = 8) => {
  const response = await http.get("/reviews", { params: { limit } });
  return response.data as Review[];
};
export const findFollowingReviews = async (limit = 8) => {
  const response = await http.get("/reviews/following", { params: { limit } });
  return response.data as Review[];
};
export const updateReview = async (reviewId: string, rating: number, body: string) => {
  const response = await http.put("/reviews/" + reviewId, { rating, body });
  return response.data;
};
export const deleteReview = async (reviewId: string) => {
  await http.delete("/reviews/" + reviewId);
};
