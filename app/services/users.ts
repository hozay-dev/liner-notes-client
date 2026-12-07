import http from "./http";
import type { Crate, Review, User, Album } from "../types";

export const signin = async (credentials: { username: string; password: string }) => {
  const response = await http.post("/users/signin", credentials);
  return response.data as User;
};
export const signup = async (user: Partial<User> & { password: string }) => {
  const response = await http.post("/users/signup", user);
  return response.data as User;
};
export const signout = async () => {
  await http.post("/users/signout");
};
export const profile = async () => {
  const response = await http.get("/users/profile");
  return response.data as User;
};
export const findUserById = async (userId: string) => {
  const response = await http.get("/users/" + userId);
  return response.data as User;
};
export const findAllUsers = async (role?: string) => {
  const response = await http.get("/users", { params: role ? { role } : {} });
  return response.data as User[];
};
export const findRecentUsers = async (limit = 6) => {
  const response = await http.get("/users/recent", { params: { limit } });
  return response.data as User[];
};
export const updateUser = async (userId: string, updates: Partial<User> & { password?: string }) => {
  const response = await http.put("/users/" + userId, updates);
  return response.data as User;
};
export const deleteUser = async (userId: string) => {
  await http.delete("/users/" + userId);
};
export const findReviewsForUser = async (userId: string) => {
  const response = await http.get("/users/" + userId + "/reviews");
  return response.data as Review[];
};
export const findSavesForUser = async (userId: string) => {
  const response = await http.get("/users/" + userId + "/saves");
  return response.data as { _id: string; album: Album; createdAt: string }[];
};
export const findCratesForUser = async (userId: string) => {
  const response = await http.get("/users/" + userId + "/crates");
  return response.data as Crate[];
};
export const findFollowers = async (userId: string) => {
  const response = await http.get("/users/" + userId + "/followers");
  return response.data as User[];
};
export const findFollowing = async (userId: string) => {
  const response = await http.get("/users/" + userId + "/following");
  return response.data as User[];
};
export const followUser = async (userId: string) => {
  await http.post("/users/" + userId + "/followers");
};
export const unfollowUser = async (userId: string) => {
  await http.delete("/users/" + userId + "/followers");
};
