export type UserProfile = {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
};

export type SessionWithDetails = {
  id: string;
  watchedDate: Date;
  status: string;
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
