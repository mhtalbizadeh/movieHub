import { fallbackActors, fallbackGenres, fallbackMovies, fallbackUsers } from "@/lib/fallback-data";
import type { MovieCardType, MovieDetailType } from "@/types";

export function average(values: number[]) {
  if (values.length === 0) return 0;
  const total = values.reduce((sum, value) => sum + value, 0);
  return Number((total / values.length).toFixed(1));
}

export function mapFallbackMoviesToCards(): MovieCardType[] {
  return fallbackMovies.map((movie) => ({
    id: movie.id,
    title: movie.title,
    posterUrl: movie.posterUrl,
    releaseYear: movie.releaseYear,
    durationMinutes: movie.durationMinutes,
    director: movie.director,
    genres: fallbackGenres.filter((genre) => movie.genreIds.includes(genre.id)),
    averageRating: average(movie.ratings),
  }));
}

export function mapFallbackMovieToDetail(movieId: number, userId: number): MovieDetailType | null {
  const movie = fallbackMovies.find((item) => item.id === movieId);
  if (!movie) return null;

  const genres = fallbackGenres.filter((genre) => movie.genreIds.includes(genre.id));
  const actors = fallbackActors.filter((actor) => movie.actorIds.includes(actor.id));
  const reviews = movie.reviews.map((review) => {
    const user = fallbackUsers.find((item) => item.id === review.userId);
    return {
      id: review.id,
      content: review.content,
      createdAt: review.createdAt,
      user: {
        id: review.userId,
        name: user?.name ?? "کاربر ناشناس",
      },
    };
  });

  const userRating = movie.ratings.length > 0 ? movie.ratings[userId % movie.ratings.length] : null;

  const similarMovies = fallbackMovies
    .filter((item) => item.id !== movie.id && item.genreIds.some((genreId) => movie.genreIds.includes(genreId)))
    .slice(0, 4)
    .map((item) => ({
      id: item.id,
      title: item.title,
      posterUrl: item.posterUrl,
      releaseYear: item.releaseYear,
      durationMinutes: item.durationMinutes,
      director: item.director,
      genres: fallbackGenres.filter((genre) => item.genreIds.includes(genre.id)),
      averageRating: average(item.ratings),
    }));

  return {
    id: movie.id,
    title: movie.title,
    description: movie.description,
    posterUrl: movie.posterUrl,
    releaseYear: movie.releaseYear,
    durationMinutes: movie.durationMinutes,
    director: movie.director,
    country: movie.country,
    language: movie.language,
    genres,
    actors,
    averageRating: average(movie.ratings),
    reviews,
    userRating,
    similarMovies,
  };
}

export function mapFallbackOptions() {
  return {
    genres: fallbackGenres,
    actors: fallbackActors,
  };
}

export function fallbackStats() {
  const totalRatings = fallbackMovies.reduce((sum, movie) => sum + movie.ratings.length, 0);
  const totalReviews = fallbackMovies.reduce((sum, movie) => sum + movie.reviews.length, 0);

  return {
    totalMovies: fallbackMovies.length,
    totalUsers: fallbackUsers.length,
    totalReviews,
    totalRatings,
  };
}

export function sortMovies(movies: MovieCardType[], sort: string) {
  const clone = [...movies];

  switch (sort) {
    case "oldest":
      return clone.sort((a, b) => a.releaseYear - b.releaseYear);
    case "highestRated":
      return clone.sort((a, b) => b.averageRating - a.averageRating);
    case "newest":
    default:
      return clone.sort((a, b) => b.releaseYear - a.releaseYear);
  }
}

