import http from "./http";
import type { Album, AlbumStats, Crate, Review } from "../types";

// only the fields our server keeps
const snapshot = (album: Album) => ({
  _id: album._id,
  title: album.title,
  artist: album.artist,
  artworkUrl: album.artworkUrl,
  genre: album.genre,
  releaseDate: album.releaseDate,
  trackCount: album.trackCount,
});

export const findStats = async (albumIds: string[]) => {
  if (albumIds.length === 0) return {};
  const response = await http.get("/albums/stats", { params: { ids: albumIds.join(",") } });
  return response.data as Record<string, AlbumStats>;
};
export const findSiteCounts = async () => {
  const response = await http.get("/albums/counts");
  return response.data as { users: number; albums: number; reviews: number; crates: number };
};
export const findLocalAlbum = async (albumId: string) => {
  const response = await http.get("/albums/" + albumId);
  return response.data as AlbumStats & { saved: boolean; myReview: Review | null };
};
export const findReviewsForAlbum = async (albumId: string) => {
  const response = await http.get("/albums/" + albumId + "/reviews");
  return response.data as Review[];
};
export const createReview = async (album: Album, rating: number, body: string) => {
  const response = await http.post("/albums/" + album._id + "/reviews", { rating, body, album: snapshot(album) });
  return response.data;
};
export const saveAlbum = async (album: Album) => {
  await http.put("/albums/" + album._id + "/saves", { album: snapshot(album) });
};
export const unsaveAlbum = async (albumId: string) => {
  await http.delete("/albums/" + albumId + "/saves");
};
export const findCratesForAlbum = async (albumId: string) => {
  const response = await http.get("/albums/" + albumId + "/crates");
  return response.data as Crate[];
};
export { snapshot };
