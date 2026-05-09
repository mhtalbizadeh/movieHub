export const fallbackGenres = [
  { id: 1, name: "درام" },
  { id: 2, name: "اکشن" },
  { id: 3, name: "علمی‌تخیلی" },
  { id: 4, name: "کمدی" },
  { id: 5, name: "هیجانی" },
  { id: 6, name: "ماجراجویی" },
  { id: 7, name: "انیمیشن" },
];

export const fallbackActors = [
  { id: 1, name: "Timothee Chalamet", imageUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e" },
  { id: 2, name: "Zendaya Coleman", imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2" },
  { id: 3, name: "Ryan Gosling", imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d" },
  { id: 4, name: "Emma Stone", imageUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330" },
  { id: 5, name: "Florence Pugh", imageUrl: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df" },
  { id: 6, name: "Cillian Murphy", imageUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d" },
  { id: 7, name: "Ana de Armas", imageUrl: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1" },
  { id: 8, name: "Pedro Pascal", imageUrl: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce" },
  { id: 9, name: "Margot Robbie", imageUrl: "https://images.unsplash.com/photo-1463453091185-61582044d556" },
  { id: 10, name: "Chris Evans", imageUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7" },
  { id: 11, name: "Saoirse Ronan", imageUrl: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e" },
  { id: 12, name: "Oscar Isaac", imageUrl: "https://images.unsplash.com/photo-1504257432389-52343af06ae3" },
];

export const fallbackUsers = [
  { id: 1, name: "Admin User", email: "admin@moviehub.local", role: "ADMIN" },
  { id: 2, name: "Sara Johnson", email: "sara@moviehub.local", role: "USER" },
  { id: 3, name: "Michael Lee", email: "michael@moviehub.local", role: "USER" },
];

export type FallbackReview = {
  id: number;
  userId: number;
  content: string;
  createdAt: string;
};

export type FallbackMovie = {
  id: number;
  title: string;
  description: string;
  posterUrl: string;
  releaseYear: number;
  durationMinutes: number;
  country: string;
  language: string;
  director: string;
  genreIds: number[];
  actorIds: number[];
  ratings: number[];
  reviews: FallbackReview[];
};

export const fallbackMovies: FallbackMovie[] = [
  {
    id: 1,
    title: "Echoes of Tomorrow",
    description:
      "A young physicist discovers a time fracture that lets her witness small fragments of the future, forcing her to choose between love and destiny.",
    posterUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba",
    releaseYear: 2024,
    durationMinutes: 132,
    country: "USA",
    language: "English",
    director: "Denis Villeneuve",
    genreIds: [1, 3, 5],
    actorIds: [1, 2, 12],
    ratings: [5, 4],
    reviews: [
      {
        id: 1,
        userId: 2,
        content: "Outstanding visuals, strong pacing, and emotional depth. A must-watch sci-fi drama.",
        createdAt: "2026-01-12T09:00:00.000Z",
      },
    ],
  },
  {
    id: 2,
    title: "Neon Skyline",
    description:
      "In a rain-soaked mega city, a retired detective returns for one final case tied to his own erased memories.",
    posterUrl: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c",
    releaseYear: 2023,
    durationMinutes: 118,
    country: "Canada",
    language: "English",
    director: "Alex Garland",
    genreIds: [2, 3, 5],
    actorIds: [3, 7, 6],
    ratings: [4, 4, 5],
    reviews: [
      {
        id: 2,
        userId: 3,
        content: "A stylish cyber-thriller with a surprisingly human story at its core.",
        createdAt: "2026-02-02T09:00:00.000Z",
      },
    ],
  },
  {
    id: 3,
    title: "Golden Hour",
    description:
      "Two rival filmmakers are forced to collaborate on a documentary that unexpectedly changes both their lives.",
    posterUrl: "https://images.unsplash.com/photo-1478720568477-152d9b164e26",
    releaseYear: 2022,
    durationMinutes: 109,
    country: "UK",
    language: "English",
    director: "Greta Gerwig",
    genreIds: [1, 4],
    actorIds: [4, 11, 10],
    ratings: [5, 4],
    reviews: [],
  },
  {
    id: 4,
    title: "Dune Colony",
    description:
      "Settlers on a distant desert moon fight for survival when their only water source becomes a political weapon.",
    posterUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1",
    releaseYear: 2025,
    durationMinutes: 146,
    country: "USA",
    language: "English",
    director: "Nia DaCosta",
    genreIds: [6, 3, 2],
    actorIds: [5, 8, 1],
    ratings: [5, 5, 4],
    reviews: [
      {
        id: 3,
        userId: 1,
        content: "Ambitious world-building and excellent performances from the lead cast.",
        createdAt: "2026-03-05T09:00:00.000Z",
      },
    ],
  },
  {
    id: 5,
    title: "Silent Avenue",
    description:
      "A concert pianist with hearing loss returns to her hometown and uncovers a decades-old mystery hidden in old recordings.",
    posterUrl: "https://images.unsplash.com/photo-1500673922987-e212871fec22",
    releaseYear: 2021,
    durationMinutes: 101,
    country: "France",
    language: "French",
    director: "Celine Sciamma",
    genreIds: [1, 5],
    actorIds: [11, 7, 12],
    ratings: [3, 4],
    reviews: [],
  },
  {
    id: 6,
    title: "Crimson Protocol",
    description:
      "An idealistic analyst exposes a classified military AI program and is forced on the run across three continents.",
    posterUrl: "https://images.unsplash.com/photo-1460881680858-30d872d5b530",
    releaseYear: 2020,
    durationMinutes: 123,
    country: "Germany",
    language: "English",
    director: "Christopher McQuarrie",
    genreIds: [2, 5],
    actorIds: [10, 6, 9],
    ratings: [4, 4],
    reviews: [
      {
        id: 4,
        userId: 2,
        content: "Sharp action choreography and tense storytelling from start to finish.",
        createdAt: "2026-01-30T09:00:00.000Z",
      },
    ],
  },
  {
    id: 7,
    title: "Paper Planets",
    description:
      "A lonely comic artist imagines entire worlds to cope with grief, until one of his fictional characters starts writing back.",
    posterUrl: "https://images.unsplash.com/photo-1513106580091-1d82408b8cd6",
    releaseYear: 2019,
    durationMinutes: 98,
    country: "Japan",
    language: "Japanese",
    director: "Makoto Shinkai",
    genreIds: [7, 1, 3],
    actorIds: [2, 8, 4],
    ratings: [4],
    reviews: [],
  },
  {
    id: 8,
    title: "Midnight Atlas",
    description:
      "A cartographer and a journalist travel through politically unstable regions to complete a forbidden map.",
    posterUrl: "https://images.unsplash.com/photo-1504711434969-e33886168f5c",
    releaseYear: 2018,
    durationMinutes: 115,
    country: "Spain",
    language: "Spanish",
    director: "J.A. Bayona",
    genreIds: [6, 1],
    actorIds: [12, 5, 3],
    ratings: [4, 4, 3],
    reviews: [],
  },
  {
    id: 9,
    title: "Parallel Hearts",
    description:
      "After a quantum accident, two strangers in parallel universes can communicate for exactly seven minutes each night.",
    posterUrl: "https://images.unsplash.com/photo-1517602302552-471fe67acf66",
    releaseYear: 2023,
    durationMinutes: 112,
    country: "South Korea",
    language: "Korean",
    director: "Park Chan-wook",
    genreIds: [3, 1, 4],
    actorIds: [9, 8, 1],
    ratings: [5, 4],
    reviews: [],
  },
  {
    id: 10,
    title: "The Last Encore",
    description:
      "A former pop icon mentors a rebellious street singer while preparing for the biggest comeback show of her life.",
    posterUrl: "https://images.unsplash.com/photo-1497032205916-ac775f0649ae",
    releaseYear: 2024,
    durationMinutes: 107,
    country: "USA",
    language: "English",
    director: "Damien Chazelle",
    genreIds: [1, 4],
    actorIds: [4, 2, 3],
    ratings: [5, 5, 4],
    reviews: [
      {
        id: 5,
        userId: 3,
        content: "Heartfelt and entertaining. Great chemistry between the leads.",
        createdAt: "2026-03-20T09:00:00.000Z",
      },
    ],
  },
];

