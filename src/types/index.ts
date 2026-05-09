export type UserRole = "USER" | "ADMIN";

export type GenreType = {
  id: number;
  name: string;
};

export type ActorType = {
  id: number;
  name: string;
  imageUrl: string | null;
};

export type ReviewType = {
  id: number;
  content: string;
  createdAt: string;
  user: {
    id: number;
    name: string;
  };
};

export type MovieCardType = {
  id: number;
  title: string;
  posterUrl: string;
  releaseYear: number;
  durationMinutes: number;
  director: string;
  genres: GenreType[];
  averageRating: number;
};

export type MovieDetailType = MovieCardType & {
  description: string;
  country: string;
  language: string;
  actors: ActorType[];
  reviews: ReviewType[];
  userRating: number | null;
  similarMovies: MovieCardType[];
};

