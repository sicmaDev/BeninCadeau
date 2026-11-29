"use client";

import { useParams } from "next/navigation";
import BlogEditor from "../BlogEditor";

export default function EditBlogPostPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return <p className="p-4 text-muted text-center mb-0">Article introuvable.</p>;
  }
  return <BlogEditor key={id} postId={id} />;
}
