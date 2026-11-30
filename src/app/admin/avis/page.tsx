"use client";

import React, { useState, useEffect } from 'react';
import { useAdminToast } from '@/app/admin/toast-context';

type ReviewStatus = 'EN_ATTENTE' | 'APPROUVE' | 'REJETE';

interface Review {
  id: number;
  rating: number;
  comment: string;
  photo: string | null;
  status: ReviewStatus;
  createdAt: string;
  product: { id: number; name: string; slug: string };
  user: { id: number; name: string; email: string };
}

const statusOptions: { value: ReviewStatus; label: string }[] = [
  { value: 'EN_ATTENTE', label: 'En attente' },
  { value: 'APPROUVE', label: 'Approuvés' },
  { value: 'REJETE', label: 'Rejetés' },
];

const statusBadge: Record<ReviewStatus, { label: string; className: string }> = {
  EN_ATTENTE: { label: 'En attente', className: 'status-warning-badge' },
  APPROUVE: { label: 'Approuvé', className: 'status-success-badge' },
  REJETE: { label: 'Rejeté', className: 'status-danger-badge' },
};

export default function AdminReviewsPage() {
  const { showToast } = useAdminToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [selectedStatus, setSelectedStatus] = useState<ReviewStatus>('EN_ATTENTE');
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modales : photo agrandie, avis complet, confirmation de suppression
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [viewingReview, setViewingReview] = useState<Review | null>(null);
  const [deletingReview, setDeletingReview] = useState<Review | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchReviews(selectedStatus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchReviews = async (status: ReviewStatus) => {
    try {
      const res = await fetch(`/api/admin/reviews?status=${status}`);
      if (res.ok) {
        const data = await res.json();
        setReviews(data.reviews || []);
        setCounts(data.counts || {});
      } else {
        showToast("Erreur lors du chargement des avis.", "error");
      }
    } catch (e) {
      console.error(e);
      showToast("Erreur lors du chargement des avis.", "error");
    } finally {
      setLoading(false);
    }
  };

  const filterReviews = (status: ReviewStatus) => {
    setSelectedStatus(status);
    setCurrentPage(1);
    fetchReviews(status);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handleChangeStatus = async (review: Review, status: ReviewStatus) => {
    setBusyId(review.id);
    try {
      const res = await fetch('/api/admin/reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: review.id, status }),
      });

      if (res.ok) {
        showToast(status === 'APPROUVE' ? "Avis approuvé et publié." : "Avis rejeté.", "success");
        setViewingReview(null);
        fetchReviews(selectedStatus);
      } else {
        const data = await res.json();
        showToast(data.error || "Impossible de modifier le statut.", "error");
      }
    } catch {
      showToast("Erreur réseau.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deletingReview) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/reviews?id=${deletingReview.id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        showToast("Avis supprimé.", "success");
        setDeletingReview(null);
        setViewingReview(null);
        fetchReviews(selectedStatus);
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

  const renderStars = (rating: number) => (
    <span className="text-warning text-nowrap" title={`${rating}/5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <i key={n} className={`ti ${n <= rating ? 'ti-star-filled' : 'ti-star'}`}></i>
      ))}
    </span>
  );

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
  const filteredReviews = q === ""
    ? reviews
    : reviews.filter(r =>
        r.product.name.toLowerCase().includes(q) ||
        r.user.name.toLowerCase().includes(q) ||
        r.comment.toLowerCase().includes(q)
      );

  const totalPages = Math.max(1, Math.ceil(filteredReviews.length / itemsPerPage));
  const paginatedReviews = filteredReviews.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <>
      {/* Header */}
      <div className="row">
        <div className="col-12">
          <div className="mb-4">
            <h1 className="fs-3 mb-1 text-dark">Avis Clients</h1>
            <p className="mb-0 text-secondary">Modérez les avis laissés par les clients avant leur publication sur les fiches produits</p>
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
                onClick={() => filterReviews(opt.value)}
                className={`btn btn-sm ${
                  selectedStatus === opt.value ? 'btn-primary' : 'btn-outline-secondary'
                }`}
              >
                {opt.label} ({counts[opt.value] ?? 0})
              </button>
            ))}
          </div>
        </div>
        <div className="col-12 col-md-4">
          <input
            type="text"
            className="form-control"
            placeholder="Rechercher par produit, client, commentaire..."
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
            {filteredReviews.length === 0 ? (
              <p className="p-4 text-muted text-center mb-0">Aucun avis trouvé.</p>
            ) : (
              <table className="table mb-0 text-nowrap table-hover">
                <thead className="table-light border-light">
                  <tr>
                    <th className="text-dark">Produit</th>
                    <th className="text-dark">Client</th>
                    <th className="text-dark">Note</th>
                    <th className="text-dark">Commentaire</th>
                    <th className="text-dark">Photo</th>
                    <th className="text-dark">Date</th>
                    <th className="text-dark">Statut</th>
                    <th className="text-dark text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="align-middle">
                  {paginatedReviews.map((review) => (
                    <tr key={review.id}>
                      <td className="fw-bold text-dark">{review.product.name}</td>
                      <td>
                        <span className="fw-semibold text-dark d-block">{review.user.name}</span>
                        <span className="text-secondary small">{review.user.email}</span>
                      </td>
                      <td>{renderStars(review.rating)}</td>
                      <td
                        className="text-secondary cursor-pointer"
                        style={{ maxWidth: "260px", overflow: "hidden", textOverflow: "ellipsis" }}
                        title="Voir l'avis complet"
                        onClick={() => setViewingReview(review)}
                      >
                        {review.comment}
                      </td>
                      <td>
                        {review.photo ? (
                          <img
                            src={review.photo}
                            alt="Photo de l'avis"
                            className="cursor-pointer"
                            onClick={() => setPhotoPreview(review.photo)}
                            style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 8 }}
                          />
                        ) : (
                          <span className="text-secondary small">—</span>
                        )}
                      </td>
                      <td className="text-secondary">
                        <i className="ti ti-calendar me-1"></i>
                        {formatDate(review.createdAt)}
                      </td>
                      <td>
                        <span
                          className={`badge ${statusBadge[review.status].className}`}
                          style={{ fontSize: "11px", padding: "5px 10px" }}
                        >
                          {statusBadge[review.status].label}
                        </span>
                      </td>
                      <td className="text-center">
                        {review.status !== 'APPROUVE' && (
                          <button
                            onClick={() => handleChangeStatus(review, 'APPROUVE')}
                            disabled={busyId === review.id}
                            className="btn btn-outline-success btn-sm px-2 rounded-2 me-2 fw-semibold"
                            style={{ fontSize: "12px" }}
                          >
                            <i className="ti ti-check me-1"></i> Approuver
                          </button>
                        )}
                        {review.status !== 'REJETE' && (
                          <button
                            onClick={() => handleChangeStatus(review, 'REJETE')}
                            disabled={busyId === review.id}
                            className="btn btn-outline-warning btn-sm px-2 rounded-2 me-2 fw-semibold"
                            style={{ fontSize: "12px" }}
                          >
                            <i className="ti ti-x me-1"></i> Rejeter
                          </button>
                        )}
                        <span
                          onClick={() => setDeletingReview(review)}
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
                      Affichage de {(currentPage - 1) * itemsPerPage + 1} à {Math.min(currentPage * itemsPerPage, filteredReviews.length)} sur {filteredReviews.length} avis
                    </td>
                    <td colSpan={6} className="border-bottom-0">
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

      {/* Avis complet Modal */}
      {viewingReview && (
        <div
          className="modal show d-block"
          tabIndex={-1}
          role="dialog"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title text-dark fw-bold">Avis sur : {viewingReview.product.name}</h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setViewingReview(null)}
                ></button>
              </div>
              <div className="modal-body text-dark" style={{ maxHeight: "70vh", overflowY: "auto" }}>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <strong className="text-dark d-block">{viewingReview.user.name}</strong>
                    <span className="text-secondary small">{formatDate(viewingReview.createdAt)}</span>
                  </div>
                  {renderStars(viewingReview.rating)}
                </div>
                <p className="mb-3" style={{ whiteSpace: "pre-line" }}>{viewingReview.comment}</p>
                {viewingReview.photo && (
                  <img
                    src={viewingReview.photo}
                    alt="Photo de l'avis"
                    className="rounded cursor-pointer"
                    onClick={() => setPhotoPreview(viewingReview.photo)}
                    style={{ maxWidth: "100%", maxHeight: 240, objectFit: "cover" }}
                  />
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setViewingReview(null)}
                >
                  Fermer
                </button>
                {viewingReview.status !== 'REJETE' && (
                  <button
                    type="button"
                    className="btn btn-outline-warning"
                    disabled={busyId === viewingReview.id}
                    onClick={() => handleChangeStatus(viewingReview, 'REJETE')}
                  >
                    Rejeter
                  </button>
                )}
                {viewingReview.status !== 'APPROUVE' && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={busyId === viewingReview.id}
                    onClick={() => handleChangeStatus(viewingReview, 'APPROUVE')}
                  >
                    Approuver
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Photo agrandie Modal */}
      {photoPreview && (
        <div
          className="modal show d-block"
          tabIndex={-1}
          role="dialog"
          style={{ backgroundColor: 'rgba(0,0,0,0.75)', zIndex: 1060 }}
          onClick={() => setPhotoPreview(null)}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg" role="document">
            <div className="modal-content bg-transparent border-0">
              <div className="d-flex justify-content-end mb-2">
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Close"
                  onClick={() => setPhotoPreview(null)}
                ></button>
              </div>
              <img
                src={photoPreview}
                alt="Photo de l'avis"
                className="rounded"
                style={{ maxWidth: "100%", maxHeight: "80vh", objectFit: "contain", margin: "0 auto" }}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>
        </div>
      )}

      {/* Confirmation de suppression Modal */}
      {deletingReview && (
        <div
          className="modal show d-block"
          tabIndex={-1}
          role="dialog"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1070 }}
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title text-dark fw-bold">Supprimer l&apos;avis</h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setDeletingReview(null)}
                ></button>
              </div>
              <div className="modal-body text-dark">
                <p className="mb-0">
                  Voulez-vous vraiment supprimer définitivement l&apos;avis de <strong>{deletingReview.user.name}</strong> sur <strong>{deletingReview.product.name}</strong> ? Cette action est irréversible.
                </p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setDeletingReview(null)}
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
