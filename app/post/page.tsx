import { redirect } from "next/navigation";
import { PostForm } from "@/components/post-form";
import { campuses } from "@/lib/catalog";
import { getViewer } from "@/lib/session";

export const metadata = { title: "Post item" };

export default async function Post() {
  const viewer = await getViewer();
  if (!viewer) redirect("/signup?returnTo=%2Fpost");
  return <div className="mx-auto max-w-2xl space-y-4">
    <div className="space-y-2">
      <h1>Post an item</h1>
      <p className="text-sm text-muted-foreground">Your listing will use your campus, {campuses[viewer.campus]}.</p>
    </div>
    <PostForm />
  </div>;
}
