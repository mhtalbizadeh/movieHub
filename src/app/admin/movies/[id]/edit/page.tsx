import { MovieForm } from "@/components/movies/MovieForm";

export default async function EditMoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const movieId = Number(id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-100">ویرایش فیلم</h1>
        <p className="text-sm text-slate-400">اطلاعات فیلم، ژانرها و بازیگران را به‌روزرسانی کنید.</p>
      </div>
      <MovieForm mode="edit" movieId={movieId} />
    </div>
  );
}

