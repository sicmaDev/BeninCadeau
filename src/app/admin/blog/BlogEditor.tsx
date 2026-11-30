"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAdminToast } from "@/app/admin/toast-context";
import { slugify } from "@/utils/catalogue";

// Formulaire partagé par la création (/admin/blog/create) et la modification (/admin/blog/[id]).
export default function BlogEditor({ postId }: { postId?: number }) {
  const router = useRouter();
  const { showToast } = useAdminToast();

  const [loading, setLoading] = useState(!!postId);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Form Fields
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  // Le slug suit le titre tant qu'il n'a pas été modifié à la main
  const [slugEdited, setSlugEdited] = useState(!!postId);
  const [excerpt, setExcerpt] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [content, setContent] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [published, setPublished] = useState(false);
  const [publishedAt, setPublishedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!postId) return;
    const fetchPost = async () => {
      try {
        const res = await fetch(`/api/admin/blog?id=${postId}`);
        const data = await res.json();
        if (res.ok && data.post) {
          const p = data.post;
          setTitle(p.title);
          setSlug(p.slug);
          setExcerpt(p.excerpt);
          setCoverImage(p.coverImage || "");
          setContent(p.content);
          setMetaDescription(p.metaDescription || "");
          setPublished(p.published);
          setPublishedAt(p.publishedAt);
        } else {
          showToast(data.error || "Article introuvable.", "error");
          router.push("/admin/blog");
        }
      } catch (e) {
        console.error(e);
        showToast("Erreur lors du chargement de l'article.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  const handleTitleChange = (text: string) => {
    setTitle(text);
    if (!slugEdited) setSlug(slugify(text));
  };

  // Envoi de l'image dès sa sélection : le serveur la vérifie, la redimensionne et renvoie son URL.
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setCoverImage(data.url);
      } else {
        showToast(data.error || "Impossible d'envoyer l'image.", "error");
      }
    } catch {
      showToast("Erreur réseau pendant l'envoi de l'image.", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalSlug = slugify(slug || title);
    if (!finalSlug) {
      showToast("Le slug (URL) est invalide.", "error");
      return;
    }
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/blog", {
        method: postId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: postId,
          title,
          slug: finalSlug,
          excerpt,
          coverImage: coverImage || null,
          content,
          metaDescription: metaDescription || null,
          published,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        showToast(postId ? "Article mis à jour." : "Article créé.", "success");
        router.push("/admin/blog");
      } else {
        showToast(data.error || "Erreur lors de la sauvegarde.", "error");
      }
    } catch {
      showToast("Erreur réseau.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center py-10" style={{ minHeight: "60vh" }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Chargement...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* HEADER ROW */}
      <div className="row">
        <div className="col-12">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
            <div>
              <h1 className="fs-3 mb-1 text-dark">
                {postId ? "Modifier l'Article" : "Nouvel Article"}
              </h1>
              <p className="mb-0 text-secondary">
                {postId ? "Modifiez le contenu et la publication de cet article" : "Rédigez un nouvel article pour le blog"}
              </p>
            </div>
            <div>
              <Link href="/admin/blog" className="btn btn-outline-secondary">
                ← Retour aux articles
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* FORM CARD */}
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="row">
                  {/* Title */}
                  <div className="col-12 col-md-6 mb-3">
                    <label htmlFor="postTitle" className="form-label text-dark fw-medium">
                      Titre de l&apos;article *
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="postTitle"
                      placeholder="Ex: 10 idées cadeaux pour la fête des mères"
                      required
                      maxLength={191}
                      value={title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                    />
                  </div>

                  {/* Slug */}
                  <div className="col-12 col-md-6 mb-3">
                    <label htmlFor="postSlug" className="form-label text-dark fw-medium">
                      Slug (URL) *
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="postSlug"
                      placeholder="idees-cadeaux-fete-des-meres"
                      required
                      maxLength={80}
                      value={slug}
                      onChange={(e) => {
                        setSlugEdited(true);
                        setSlug(e.target.value);
                      }}
                      onBlur={() => setSlug(slugify(slug))}
                    />
                    <small className="text-secondary d-block mt-1">Adresse de l&apos;article : /blog/{slug || "…"}</small>
                  </div>

                  {/* Excerpt */}
                  <div className="col-12 mb-3">
                    <label htmlFor="postExcerpt" className="form-label text-dark fw-medium">
                      Résumé *
                    </label>
                    <textarea
                      className="form-control"
                      id="postExcerpt"
                      rows={2}
                      placeholder="Quelques lignes affichées dans la liste des articles"
                      required
                      maxLength={300}
                      value={excerpt}
                      onChange={(e) => setExcerpt(e.target.value)}
                    ></textarea>
                    <small className="text-secondary d-block mt-1 text-end">{excerpt.length}/300</small>
                  </div>

                  {/* Cover Image */}
                  <div className="col-12 mb-3">
                    <label htmlFor="postCover" className="form-label text-dark fw-medium">
                      Image de couverture
                    </label>
                    <div className="d-flex flex-column flex-sm-row align-items-sm-center gap-3">
                      <div
                        className="border rounded d-flex align-items-center justify-content-center bg-light overflow-hidden position-relative"
                        style={{ width: 192, height: 108, flexShrink: 0 }}
                      >
                        {coverImage ? (
                          <img src={coverImage} alt="Aperçu" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          <i className="ti ti-photo fs-3 text-secondary"></i>
                        )}
                      </div>
                      <div>
                        <input
                          type="file"
                          className="form-control"
                          id="postCover"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleImageChange}
                          disabled={uploading}
                        />
                        <small className="text-secondary d-block mt-1">
                          {uploading ? "Envoi en cours…" : "JPG, PNG ou WebP, 5 Mo maximum. Format paysage conseillé."}
                        </small>
                        {coverImage && !uploading && (
                          <button
                            type="button"
                            className="btn btn-link link-danger p-0 mt-1 small"
                            onClick={() => setCoverImage("")}
                          >
                            <i className="ti ti-trash me-1"></i> Retirer l&apos;image
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="col-12 mb-3">
                    <label htmlFor="postContent" className="form-label text-dark fw-medium">
                      Contenu *
                    </label>
                    <textarea
                      className="form-control"
                      id="postContent"
                      rows={16}
                      required
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                    ></textarea>
                    <small className="text-secondary d-block mt-1">
                      <i className="ti ti-info-circle me-1"></i>
                      Laissez une ligne vide entre deux paragraphes. Commencez une ligne par ## pour un intertitre.
                    </small>
                  </div>

                  {/* Meta description */}
                  <div className="col-12 mb-3">
                    <label htmlFor="postMeta" className="form-label text-dark fw-medium">
                      Méta-description (référencement)
                    </label>
                    <textarea
                      className="form-control"
                      id="postMeta"
                      rows={2}
                      placeholder="Texte affiché sous le titre dans les résultats Google"
                      maxLength={160}
                      value={metaDescription}
                      onChange={(e) => setMetaDescription(e.target.value)}
                    ></textarea>
                    <small className={`d-block mt-1 text-end ${metaDescription.length >= 160 ? "text-danger" : "text-secondary"}`}>
                      {metaDescription.length}/160
                    </small>
                  </div>

                  {/* Published */}
                  <div className="col-12 mb-4">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="postPublished"
                        checked={published}
                        onChange={(e) => setPublished(e.target.checked)}
                      />
                      <label className="form-check-label text-secondary" htmlFor="postPublished">
                        Publier cet article sur le site
                        {publishedAt && (
                          <> (publié pour la première fois le {new Date(publishedAt).toLocaleDateString("fr-FR")})</>
                        )}
                      </label>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary" disabled={submitting || uploading}>
                    {submitting ? (
                      <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                    ) : null}
                    {postId ? "Enregistrer les modifications" : "Créer l'article"}
                  </button>
                  <Link href="/admin/blog" className="btn btn-secondary">
                    Annuler
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
