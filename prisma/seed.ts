import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "node:crypto";

const prisma = new PrismaClient();

function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

const genres = ["Drama", "Action", "Sci-Fi", "Comedy", "Thriller", "Adventure", "Animation"];

const actors = [
  { name: "Timothee Chalamet", imageUrl: "https://images.unsplash.com/photo-1552058544-f2b08422138a" },
  { name: "Zendaya Coleman", imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2" },
  { name: "Ryan Gosling", imageUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e" },
  { name: "Emma Stone", imageUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330" },
  { name: "Florence Pugh", imageUrl: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df" },
  { name: "Cillian Murphy", imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d" },
  { name: "Ana de Armas", imageUrl: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1" },
  { name: "Pedro Pascal", imageUrl: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce" },
  { name: "Margot Robbie", imageUrl: "https://images.unsplash.com/photo-1463453091185-61582044d556" },
  { name: "Chris Evans", imageUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d" },
  { name: "Saoirse Ronan", imageUrl: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e" },
  { name: "Oscar Isaac", imageUrl: "https://images.unsplash.com/photo-1504257432389-52343af06ae3" },
];

type SeedMovie = {
  title: string;
  description: string;
  posterUrl: string;
  releaseYear: number;
  durationMinutes: number;
  country: string;
  language: string;
  director: string;
  genres: string[];
  actors: string[];
};

const movies: SeedMovie[] = [
  {
    title: "Echoes of Tomorrow",
    description:
      "A young physicist discovers a time fracture that lets her witness small fragments of the future, forcing her to choose between love and destiny.",
    posterUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba",
    releaseYear: 2024,
    durationMinutes: 132,
    country: "USA",
    language: "English",
    director: "Denis Villeneuve",
    genres: ["Sci-Fi", "Drama", "Thriller"],
    actors: ["Timothee Chalamet", "Zendaya Coleman", "Oscar Isaac"],
  },
  {
    title: "Neon Skyline",
    description:
      "In a rain-soaked mega city, a retired detective returns for one final case tied to his own erased memories.",
    posterUrl: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c",
    releaseYear: 2023,
    durationMinutes: 118,
    country: "Canada",
    language: "English",
    director: "Alex Garland",
    genres: ["Action", "Sci-Fi", "Thriller"],
    actors: ["Ryan Gosling", "Ana de Armas", "Cillian Murphy"],
  },
  {
    title: "Golden Hour",
    description:
      "Two rival filmmakers are forced to collaborate on a documentary that unexpectedly changes both their lives.",
    posterUrl: "https://images.unsplash.com/photo-1478720568477-152d9b164e26",
    releaseYear: 2022,
    durationMinutes: 109,
    country: "UK",
    language: "English",
    director: "Greta Gerwig",
    genres: ["Drama", "Comedy"],
    actors: ["Emma Stone", "Saoirse Ronan", "Chris Evans"],
  },
  {
    title: "Dune Colony",
    description:
      "Settlers on a distant desert moon fight for survival when their only water source becomes a political weapon.",
    posterUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1",
    releaseYear: 2025,
    durationMinutes: 146,
    country: "USA",
    language: "English",
    director: "Nia DaCosta",
    genres: ["Adventure", "Sci-Fi", "Action"],
    actors: ["Florence Pugh", "Pedro Pascal", "Timothee Chalamet"],
  },
  {
    title: "Silent Avenue",
    description:
      "A concert pianist with hearing loss returns to her hometown and uncovers a decades-old mystery hidden in old recordings.",
    posterUrl: "https://images.unsplash.com/photo-1500673922987-e212871fec22",
    releaseYear: 2021,
    durationMinutes: 101,
    country: "France",
    language: "French",
    director: "Celine Sciamma",
    genres: ["Drama", "Thriller"],
    actors: ["Saoirse Ronan", "Ana de Armas", "Oscar Isaac"],
  },
  {
    title: "Crimson Protocol",
    description:
      "An idealistic analyst exposes a classified military AI program and is forced on the run across three continents.",
    posterUrl: "https://images.unsplash.com/photo-1460881680858-30d872d5b530",
    releaseYear: 2020,
    durationMinutes: 123,
    country: "Germany",
    language: "English",
    director: "Christopher McQuarrie",
    genres: ["Action", "Thriller"],
    actors: ["Chris Evans", "Cillian Murphy", "Margot Robbie"],
  },
  {
    title: "Paper Planets",
    description:
      "A lonely comic artist imagines entire worlds to cope with grief, until one of his fictional characters starts writing back.",
    posterUrl: "https://images.unsplash.com/photo-1513106580091-1d82408b8cd6",
    releaseYear: 2019,
    durationMinutes: 98,
    country: "Japan",
    language: "Japanese",
    director: "Makoto Shinkai",
    genres: ["Animation", "Drama", "Sci-Fi"],
    actors: ["Zendaya Coleman", "Pedro Pascal", "Emma Stone"],
  },
  {
    title: "Midnight Atlas",
    description:
      "A cartographer and a journalist travel through politically unstable regions to complete a forbidden map.",
    posterUrl: "https://images.unsplash.com/photo-1478720568477-152d9b164e26",
    releaseYear: 2018,
    durationMinutes: 115,
    country: "Spain",
    language: "Spanish",
    director: "J.A. Bayona",
    genres: ["Adventure", "Drama"],
    actors: ["Oscar Isaac", "Florence Pugh", "Ryan Gosling"],
  },
  {
    title: "Parallel Hearts",
    description:
      "After a quantum accident, two strangers in parallel universes can communicate for exactly seven minutes each night.",
    posterUrl: "https://images.unsplash.com/photo-1517602302552-471fe67acf66",
    releaseYear: 2023,
    durationMinutes: 112,
    country: "South Korea",
    language: "Korean",
    director: "Park Chan-wook",
    genres: ["Sci-Fi", "Drama", "Comedy"],
    actors: ["Margot Robbie", "Pedro Pascal", "Timothee Chalamet"],
  },
  {
    title: "The Last Encore",
    description:
      "A former pop icon mentors a rebellious street singer while preparing for the biggest comeback show of her life.",
    posterUrl: "https://images.unsplash.com/photo-1497032205916-ac775f0649ae",
    releaseYear: 2024,
    durationMinutes: 107,
    country: "USA",
    language: "English",
    director: "Damien Chazelle",
    genres: ["Drama", "Comedy"],
    actors: ["Emma Stone", "Zendaya Coleman", "Ryan Gosling"],
  },
];

async function main() {
  await prisma.rating.deleteMany();
  await prisma.review.deleteMany();
  await prisma.watchlist.deleteMany();
  await prisma.movieGenre.deleteMany();
  await prisma.movieActor.deleteMany();
  await prisma.movie.deleteMany();
  await prisma.genre.deleteMany();
  await prisma.actor.deleteMany();
  await prisma.user.deleteMany();

  const adminUser = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@moviehub.local",
      password: hashPassword("Admin@123"),
      role: "ADMIN",
    },
  });

  const userA = await prisma.user.create({
    data: {
      name: "Sara Johnson",
      email: "sara@moviehub.local",
      password: hashPassword("User@123"),
      role: "USER",
    },
  });

  const userB = await prisma.user.create({
    data: {
      name: "Michael Lee",
      email: "michael@moviehub.local",
      password: hashPassword("User@123"),
      role: "USER",
    },
  });

  for (const genreName of genres) {
    await prisma.genre.create({ data: { name: genreName } });
  }

  for (const actor of actors) {
    await prisma.actor.create({ data: actor });
  }

  const genreRows = await prisma.genre.findMany();
  const actorRows = await prisma.actor.findMany();

  const genreMap = new Map(genreRows.map((genre) => [genre.name, genre.id]));
  const actorMap = new Map(actorRows.map((actor) => [actor.name, actor.id]));

  const createdMovies: { id: number; title: string }[] = [];

  for (const movie of movies) {
    const createdMovie = await prisma.movie.create({
      data: {
        title: movie.title,
        description: movie.description,
        posterUrl: movie.posterUrl,
        releaseYear: movie.releaseYear,
        durationMinutes: movie.durationMinutes,
        country: movie.country,
        language: movie.language,
        director: movie.director,
        movieGenres: {
          create: movie.genres.map((genreName) => ({
            genreId: genreMap.get(genreName)!,
          })),
        },
        movieActors: {
          create: movie.actors.map((actorName) => ({
            actorId: actorMap.get(actorName)!,
          })),
        },
      },
    });

    createdMovies.push({ id: createdMovie.id, title: createdMovie.title });
  }

  await prisma.rating.createMany({
    data: [
      { userId: userA.id, movieId: createdMovies[0].id, value: 5 },
      { userId: userB.id, movieId: createdMovies[0].id, value: 4 },
      { userId: userA.id, movieId: createdMovies[1].id, value: 4 },
      { userId: userB.id, movieId: createdMovies[2].id, value: 5 },
      { userId: userA.id, movieId: createdMovies[3].id, value: 5 },
      { userId: userB.id, movieId: createdMovies[4].id, value: 3 },
      { userId: adminUser.id, movieId: createdMovies[5].id, value: 4 },
      { userId: userA.id, movieId: createdMovies[6].id, value: 4 },
      { userId: userB.id, movieId: createdMovies[7].id, value: 4 },
      { userId: adminUser.id, movieId: createdMovies[8].id, value: 5 },
    ],
  });

  await prisma.review.createMany({
    data: [
      {
        userId: userA.id,
        movieId: createdMovies[0].id,
        content: "Outstanding visuals, strong pacing, and emotional depth. A must-watch sci-fi drama.",
      },
      {
        userId: userB.id,
        movieId: createdMovies[1].id,
        content: "A stylish cyber-thriller with a surprisingly human story at its core.",
      },
      {
        userId: adminUser.id,
        movieId: createdMovies[3].id,
        content: "Ambitious world-building and excellent performances from the lead cast.",
      },
      {
        userId: userA.id,
        movieId: createdMovies[5].id,
        content: "Sharp action choreography and tense storytelling from start to finish.",
      },
      {
        userId: userB.id,
        movieId: createdMovies[9].id,
        content: "Heartfelt and entertaining. Great chemistry between the leads.",
      },
    ],
  });

  await prisma.watchlist.createMany({
    data: [
      { userId: userA.id, movieId: createdMovies[2].id },
      { userId: userA.id, movieId: createdMovies[8].id },
      { userId: userB.id, movieId: createdMovies[0].id },
      { userId: userB.id, movieId: createdMovies[7].id },
      { userId: adminUser.id, movieId: createdMovies[4].id },
    ],
  });

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

