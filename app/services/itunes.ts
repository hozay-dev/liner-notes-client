import type { Album, Track } from "../types";
// the remote api. search and details come straight from itunes, not from our server
const ITUNES = "https://itunes.apple.com";

type ItunesResult = {
  wrapperType: string;
  collectionType?: string;
  collectionId: number;
  collectionName: string;
  artistName: string;
  artworkUrl100: string;
  primaryGenreName?: string;
  releaseDate?: string;
  trackCount?: number;
  collectionPrice?: number;
  collectionViewUrl?: string;
  trackId?: number;
  trackNumber?: number;
  discNumber?: number;
  trackName?: string;
  trackTimeMillis?: number;
};

// itunes supports jsonp, this is the backup for browsers where the normal fetch gets blocked
const jsonp = (url: string) =>
  new Promise<{ results: ItunesResult[] }>((resolve, reject) => {
    const name = "itunesCallback" + Date.now() + Math.floor(Math.random() * 1000);
    const script = document.createElement("script");
    const cleanup = () => {
      delete (window as unknown as Record<string, unknown>)[name];
      script.remove();
    };
    (window as unknown as Record<string, unknown>)[name] = (data: { results: ItunesResult[] }) => {
      cleanup();
      resolve(data);
    };
    script.onerror = () => {
      cleanup();
      reject(new Error("itunes didnt answer"));
    };
    script.src = url + "&callback=" + name;
    document.body.appendChild(script);
  });

const get = async (url: string) => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("itunes said " + response.status);
    return (await response.json()) as { results: ItunesResult[] };
  } catch {
    return jsonp(url);
  }
};

const toAlbum = (result: ItunesResult): Album => ({
  _id: String(result.collectionId),
  title: result.collectionName,
  artist: result.artistName,
  artworkUrl: result.artworkUrl100,
  genre: result.primaryGenreName,
  releaseDate: result.releaseDate,
  trackCount: result.trackCount,
  price: result.collectionPrice,
  appleUrl: result.collectionViewUrl,
});

export const searchAlbums = async (criteria: string) => {
  const url = ITUNES + "/search?media=music&entity=album&limit=24&term=" + encodeURIComponent(criteria);
  const data = await get(url);
  return data.results.filter((result) => result.wrapperType === "collection").map(toAlbum);
};

// first result is the album, the rest are its songs
export const findAlbumById = async (albumId: string) => {
  if (!/^\d+$/.test(albumId)) return null;
  const data = await get(ITUNES + "/lookup?entity=song&limit=200&id=" + albumId);
  const collection = data.results.find((result) => result.wrapperType === "collection");
  if (!collection) return null;
  const tracks: Track[] = data.results
    .filter((result) => result.wrapperType === "track" && result.trackName)
    .map((result) => ({
      id: String(result.trackId),
      number: result.trackNumber || 0,
      disc: result.discNumber || 1,
      name: result.trackName || "",
      millis: result.trackTimeMillis || 0,
    }))
    .sort((a, b) => a.disc - b.disc || a.number - b.number);
  return { album: toAlbum(collection), tracks };
};
