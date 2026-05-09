const genreNameMap: Record<string, string> = {
  Drama: "درام",
  Action: "اکشن",
  "Sci-Fi": "علمی‌تخیلی",
  Comedy: "کمدی",
  Thriller: "هیجانی",
  Adventure: "ماجراجویی",
  Animation: "انیمیشن",
};

const countryNameMap: Record<string, string> = {
  USA: "آمریکا",
  Canada: "کانادا",
  UK: "بریتانیا",
  France: "فرانسه",
  Germany: "آلمان",
  Japan: "ژاپن",
  Spain: "اسپانیا",
  "South Korea": "کره جنوبی",
};

const languageNameMap: Record<string, string> = {
  English: "انگلیسی",
  French: "فرانسوی",
  Japanese: "ژاپنی",
  Spanish: "اسپانیایی",
  Korean: "کره‌ای",
};

export function localizeGenreName(name: string) {
  return genreNameMap[name] ?? name;
}

export function localizeCountryName(name: string) {
  return countryNameMap[name] ?? name;
}

export function localizeLanguageName(name: string) {
  return languageNameMap[name] ?? name;
}
