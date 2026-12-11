import { redirect } from "next/navigation";
import { PostForm } from "@/components/post-form";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale-server";
import { getViewer } from "@/lib/session";

export const metadata = { title: "Post item" };

export default async function Post() {
  const [viewer, locale] = await Promise.all([getViewer(), getLocale()]);
  if (!viewer) redirect("/signup?returnTo=%2Fpost");
  const t = getMessages(locale);
  return <div className="mx-auto max-w-2xl space-y-4">
    <div className="space-y-2">
      <h1>{t.post.title}</h1>
      <p className="text-sm text-muted-foreground">{t.post.campusHint(t.campuses[viewer.campus])}</p>
    </div>
    <PostForm />
  </div>;
}
