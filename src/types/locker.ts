export type UserProfile = {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
};

export type TmdbMovieSelection = {
  tmdbId: number;
  title: string;
  overview: string;
  releaseDate: string;
  posterPath: string | null;
};

export type SessionWithDetails = {
  id: string;
  watchedDate: Date;
  status: string;
  reminderMinutesBefore: number | null;
  movie: {
    id: string;
    tmdbId: number;
    title: string;
    overview: string;
    releaseDate: string;
    posterPath: string | null;
  };
  reviews: {
    id: string;
    rating: number;
    comment: string | null;
    userId: string;
    user: UserProfile;
  }[];
};

export type WatchlistEntryWithDetails = {
  id: string;
  createdAt: Date;
  movie: {
    id: string;
    tmdbId: number;
    title: string;
    overview: string;
    releaseDate: string;
    posterPath: string | null;
  };
  proposedBy: UserProfile;
  votes: {
    id: string;
    userId: string;
    user: UserProfile;
  }[];
};
