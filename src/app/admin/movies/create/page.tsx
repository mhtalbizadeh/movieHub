import { MovieForm } from "@/components/movies/MovieForm";

export default function CreateMoviePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-100">ایجاد فیلم</h1>
        <p className="text-sm text-slate-400">فیلم جدید را همراه با ژانر، بازیگران و جزئیات کامل ثبت کنید.</p>
      </div>
      <MovieForm mode="create" />
    </div>
  );
}

