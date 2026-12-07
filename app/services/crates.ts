import http from "./http";
import { snapshot } from "./albums";
import type { Album, Crate } from "../types";

export const findPublishedCrates = async (limit?: number) => {
  const response = await http.get("/crates", { params: limit ? { limit } : {} });
  return response.data as Crate[];
};
export const findCrateById = async (crateId: string) => {
  const response = await http.get("/crates/" + crateId);
  return response.data as Crate;
};
export const createCrate = async (title: string, description: string) => {
  const response = await http.post("/crates", { title, description });
  return response.data as Crate;
};
export const updateCrate = async (crateId: string, updates: Partial<Crate>) => {
  const response = await http.put("/crates/" + crateId, updates);
  return response.data as Crate;
};
export const deleteCrate = async (crateId: string) => {
  await http.delete("/crates/" + crateId);
};
export const addAlbumToCrate = async (crateId: string, album: Album, note: string) => {
  const response = await http.post("/crates/" + crateId + "/albums", { album: snapshot(album), note });
  return response.data as Crate;
};
export const removeAlbumFromCrate = async (crateId: string, albumId: string) => {
  const response = await http.delete("/crates/" + crateId + "/albums/" + albumId);
  return response.data as Crate;
};
