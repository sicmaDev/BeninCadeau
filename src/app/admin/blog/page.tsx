"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAdminToast } from '@/app/admin/toast-context';

interface BlogPostItem {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string | null;
  published: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

const statusOptions = [
  { value: 'ALL', label: 'Tous' },
  { value: 'PUBLISHED', label: 'Publiés' },
  { value: 'DRAFT', label: 'Brouillons' },
];

export default function AdminBlogPage() {
  const { showToast } = useAdminToast();
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Confirmation de suppression
  const [deletingPost, setDeletingPost] = useState<BlogPostItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await fetch('/api/admin/blog');
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || []);
      } else {
        showToast("Erreur lors du chargement des articles.", "error");
      }
    } catch (e) {
      console.error(e);
      showToast("Erreur lors du chargement des articles.", "error");
    } finally {
      setLoading(false);
    }
  };

  const filterPosts = (status: string) => {
    setSelectedStatus(status);
    setCurrentPage(1);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handleDelete = async () => {
    if (!deletingPost) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/blog?id=${deletingPost.id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        showToast("Article supprimé.", "success");
        setDeletingPost(null);
        fetchPosts();
      } else {
        const data = await res.json();
        showToast(data.error || "Erreur lors de la suppression.", "error");
      }
    } catch {
      showToast("Erreur réseau.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center py-10" style={{ minHeight: "60vh" }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Chargement...</span>
        </div>
      </div>
    );
  }

  const q = searchQuery.trim().toLowerCase();
  const filteredPosts = posts.filter((p) =>
    (selectedStatus === 'ALL' || (selectedStatus === 'PUBLISHED' ? p.published : !p.published)) &&
    (q === "" || p.title.toLowerCase().includes(q) || p.slug.includes(q))
  );

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / itemsPerPage));
  const paginatedPosts = filteredPosts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <>
      {/* Header */}
      <div className="row">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h1 className="fs-3 mb-1 text-dark">Blog</h1>
              <p className="mb-0 text-secondary">Rédigez et publiez des articles d&apos;idées cadeaux et de conseils</p>
            </div>
            <div>
              <Link href="/admin/blog/create" className="btn btn-primary">
                <i className="ti ti-plus me-1"></i> Nouvel Article
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* FILTER & SEARCH */}
      <div className="row mb-3 g-3 align-items-center">
        <div className="col-12 col-md-8">
          <div className="d-flex flex-wrap gap-2">
            {statusOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => filterPosts(opt.value)}
                className={`btn btn-sm ${
                  selectedStatus === opt.value ? 'btn-primary' : 'btn-outline-secondary'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div className="col-12 col-md-4">
          <input
            type="text"
            className="form-control"
            placeholder="Rechercher un article..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            style={{ fontSize: "14px" }}
          />
        </div>
      </div>

      {/* Table Container */}
      <div className="row">
        <div className="col-12">
          <div className="card table-responsive">
            {filteredPosts.length === 0 ? (
              <p className="p-4 text-muted text-center mb-0">Aucun article trouvé.</p>
            ) : (
              <table className="table mb-0 text-nowrap table-hover">
                <thead className="table-light border-light">
                  <tr>
                    <th className="text-dark">Article</th>
                    <th className="text-dark">Slug (URL)</th>
                    <th className="text-dark">Publié le</th>
                    <th className="text-dark">Modifié le</th>
                    <th className="text-dark">Statut</th>
                    <th className="text-dark text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="align-middle">
                  {paginatedPosts.map((post) => (
                    <tr key={post.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          {post.coverImage ? (
                            <img
                              src={post.coverImage}
                              alt=""
                              className="rounded"
                              style={{ width: "48px", height: "48px", objectFit: "cover", flexShrink: 0 }}
                            />
                          ) : (
                            <div
                              className="rounded bg-light d-flex align-items-center justify-content-center"
                              style={{ width: "48px", height: "48px", flexShrink: 0 }}
                            >
                              <i className="ti ti-photo text-secondary"></i>
                            </div>
                          )}
                          <span
                            className="ms-3 text-dark fw-bold"
                            style={{ maxWidth: "320px", overflow: "hidden", textOverflow: "ellipsis" }}
                            title={post.title}
                          >
                            {post.title}
                          </span>
                        </div>
                      </td>
                      <td className="text-secondary">/blog/{post.slug}</td>
                      <td className="text-secondary">
                        {post.publishedAt ? formatDate(post.publishedAt) : '—'}
                      </td>
                      <td className="text-secondary">{formatDate(post.updatedAt)}</td>
                      <td>
                        <span
                          className={`badge ${post.published ? 'status-success-badge' : 'status-warning-badge'}`}
                          style={{ fontSize: "11px", padding: "5px 10px" }}
                        >
                          {post.published ? 'Publié' : 'Brouillon'}
                        </span>
                      </td>
                      <td className="text-center">
                        {post.published && (
                          <a
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-secondary me-3"
                            title="Voir sur le site"
                          >
                            <i className="ti ti-external-link fs-5"></i>
                          </a>
                        )}
                        <Link
                          href={`/admin/blog/${post.id}`}
                          className="text-primary me-3"
                          title="Modifier"
                        >
                          <i className="ti ti-edit fs-5"></i>
                        </Link>
                        <span
                          onClick={() => setDeletingPost(post)}
                          className="link-danger cursor-pointer"
                          title="Supprimer"
                        >
                          <i className="ti ti-trash fs-5"></i>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2} className="border-bottom-0 text-secondary align-middle">
                      Affichage de {(currentPage - 1) * itemsPerPage + 1} à {Math.min(currentPage * itemsPerPage, filteredPosts.length)} sur {filteredPosts.length} articles
                    </td>
                    <td colSpan={4} className="border-bottom-0">
                      <nav aria-label="Page navigation" className="d-flex justify-content-end">
                        <ul className="pagination mb-0">
                          <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                            <button
                              className="page-link"
                              onClick={() => setCurrentPage(currentPage - 1)}
                              disabled={currentPage === 1}
                            >
                              Précédent
                            </button>
                          </li>
                          {[...Array(totalPages)].map((_, i) => (
                            <li key={i} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                              <button
                                className="page-link"
                                onClick={() => setCurrentPage(i + 1)}
                              >
                                {i + 1}
                              </button>
                            </li>
                          ))}
                          <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                            <button
                              className="page-link"
                              onClick={() => setCurrentPage(currentPage + 1)}
                              disabled={currentPage === totalPages}
                            >
                              Suivant
                            </button>
                          </li>
                        </ul>
                      </nav>
                    </td>
                  </tr>
                </tfoot>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation de suppression Modal */}
      {deletingPost && (
        <div
          className="modal show d-block"
          tabIndex={-1}
          role="dialog"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1070 }}
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title text-dark fw-bold">Supprimer l&apos;article</h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setDeletingPost(null)}
                ></button>
              </div>
              <div className="modal-body text-dark">
                <p className="mb-0">
                  Voulez-vous vraiment supprimer l&apos;article <strong>« {deletingPost.title} »</strong> ? Cette action est irréversible.
                </p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setDeletingPost(null)}
                >
                  Annuler
                </button>
                <button type="button" className="btn btn-danger" disabled={deleting} onClick={handleDelete}>
                  {deleting && <span className="spinner-border spinner-border-sm me-1" role="status"></span>}
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
