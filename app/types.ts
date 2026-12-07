export type Role = "LISTENER" | "CURATOR" | "ADMIN";

export type User = {
  _id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  bio?: string;
  avatarColor?: string;
  role: Role;
  favoriteGenre?: string;
  specialty?: string;
  website?: string;
  moderationNote?: string;
  createdAt?: string;
  followerCount?: number;
  followingCount?: number;
  isFollowing?: boolean;
};

export type Album = {
  _id: string;
  title: string;
  artist: string;
  artworkUrl: string;
  genre?: string;
  releaseDate?: string;
  trackCount?: number;
  // these two only come from itunes, we dont store them
  price?: number;
  appleUrl?: string;
};

export type Track = {
  id: string;
  number: number;
  disc: number;
  name: string;
  millis: number;
};

export type Review = {
  _id: string;
  album: Album;
  author: User;
  rating: number;
  body: string;
  createdAt: string;
};

export type CrateItem = { album: Album; note: string };

export type Crate = {
  _id: string;
  title: string;
  description: string;
  curator: User;
  items: CrateItem[];
  published: boolean;
  updatedAt: string;
};

export type AlbumStats = { reviewCount: number; avgRating: number; saveCount: number };
