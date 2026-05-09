import { z } from "zod";

export const registerInputSchema = z.object({
  name: z.string().min(2, "نام باید حداقل ۲ کاراکتر باشد.").max(120, "نام بیش از حد طولانی است."),
  email: z.email("ایمیل معتبر نیست.").max(255, "ایمیل بیش از حد طولانی است."),
  password: z
    .string()
    .min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد.")
    .max(128, "رمز عبور بیش از حد طولانی است."),
});

export const loginInputSchema = z.object({
  email: z.email("ایمیل معتبر نیست.").max(255, "ایمیل بیش از حد طولانی است."),
  password: z.string().min(1, "رمز عبور الزامی است."),
});

export const movieInputSchema = z.object({
  title: z.string().min(1, "عنوان فیلم الزامی است.").max(255, "عنوان فیلم بیش از حد طولانی است."),
  description: z.string().min(10, "توضیحات فیلم باید حداقل ۱۰ کاراکتر باشد."),
  posterUrl: z.string().url("آدرس پوستر معتبر نیست."),
  releaseYear: z
    .number()
    .int("سال انتشار باید عدد صحیح باشد.")
    .min(1900, "سال انتشار نامعتبر است.")
    .max(new Date().getFullYear() + 2, "سال انتشار نامعتبر است."),
  durationMinutes: z
    .number()
    .int("مدت زمان باید عدد صحیح باشد.")
    .min(30, "مدت زمان فیلم نمی‌تواند کمتر از ۳۰ دقیقه باشد.")
    .max(500, "مدت زمان فیلم نامعتبر است."),
  country: z.string().min(2, "نام کشور الزامی است.").max(120, "نام کشور بیش از حد طولانی است."),
  language: z.string().min(2, "نام زبان الزامی است.").max(120, "نام زبان بیش از حد طولانی است."),
  director: z.string().min(2, "نام کارگردان الزامی است.").max(120, "نام کارگردان بیش از حد طولانی است."),
  genreIds: z.array(z.number().int().positive()).min(1, "حداقل یک ژانر انتخاب کنید."),
  actorIds: z.array(z.number().int().positive()).min(1, "حداقل یک بازیگر انتخاب کنید."),
});

export const ratingInputSchema = z.object({
  movieId: z.number().int("شناسه فیلم نامعتبر است.").positive("شناسه فیلم نامعتبر است."),
  value: z.number().int("امتیاز نامعتبر است.").min(1, "امتیاز باید بین ۱ تا ۵ باشد.").max(5, "امتیاز باید بین ۱ تا ۵ باشد."),
});

export const reviewInputSchema = z.object({
  movieId: z.number().int("شناسه فیلم نامعتبر است.").positive("شناسه فیلم نامعتبر است."),
  content: z.string().min(5, "متن نقد باید حداقل ۵ کاراکتر باشد.").max(1200, "متن نقد نباید بیشتر از ۱۲۰۰ کاراکتر باشد."),
});

export const watchlistInputSchema = z.object({
  movieId: z.number().int("شناسه فیلم نامعتبر است.").positive("شناسه فیلم نامعتبر است."),
});

export type MovieInput = z.infer<typeof movieInputSchema>;
export type RegisterInput = z.infer<typeof registerInputSchema>;
export type LoginInput = z.infer<typeof loginInputSchema>;
export type RatingInput = z.infer<typeof ratingInputSchema>;
export type ReviewInput = z.infer<typeof reviewInputSchema>;
export type WatchlistInput = z.infer<typeof watchlistInputSchema>;

