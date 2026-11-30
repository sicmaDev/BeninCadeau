"use client";

import React, { useState, useEffect } from 'react';
import { useAdminToast } from '@/app/admin/toast-context';

type QuoteStatus = 'NOUVEAU' | 'EN_COURS' | 'TRAITE';

interface QuoteRequest {
  id: number;
  company: string;
  contactName: string;
  email: string;
  phone: string;
  quantity: number | null;
  budget: string | null;
  occasion: string | null;
  deadline: string | null;
  message: string;
  status: QuoteStatus;
  createdAt: string;
}

const statusOptions: { value: 'ALL' | QuoteStatus; label: string }[] = [
  { value: 'ALL', label: 'Toutes' },
  { value: 'NOUVEAU', label: 'Nouvelles' },
  { value: 'EN_COURS', label: 'En cours' },
  { value: 'TRAITE', label: 'Traitées' },
];

const statusBadge: Record<QuoteStatus, { label: string; className: string }> = {
  NOUVEAU: { label: 'Nouveau', className: 'status-warning-badge' },
  EN_COURS: { label: 'En cours', className: 'status-info-badge' },
  TRAITE: { label: 'Traité', className: 'status-success-badge' },
};

export default function AdminQuotesPage() {
  const { showToast } = useAdminToast();
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | QuoteStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modales : détail et confirmation de suppression
  const [selectedQuote, setSelectedQuote] = useState<QuoteRequest | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deletingQuote, setDeletingQuote] = useState<QuoteRequest | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchQuotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchQuotes = async () => {
    try {
      const res = await fetch('/api/admin/quotes');
      if (res.ok) {
        const data = await res.json();
        setQuotes(data.quotes || []);
      } else {
        showToast("Erreur lors du chargement des demandes.", "error");
      }
    } catch (e) {
      console.error(e);
      showToast("Erreur lors du chargement des demandes.", "error");
    } finally {
      setLoading(false);
    }
  };

  const filterQuotes = (status: 'ALL' | QuoteStatus) => {
    setSelectedStatus(status);
    setCurrentPage(1);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handleChangeStatus = async (quote: QuoteRequest, status: QuoteStatus) => {
    if (quote.status === status) return;
    setUpdatingStatus(true);
    try {
      const res = await fetch('/api/admin/quotes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: quote.id, status }),
      });

      if (res.ok) {
        showToast("Statut de la demande mis à jour.", "success");
        setQuotes((list) => list.map((q) => (q.id === quote.id ? { ...q, status } : q)));
        setSelectedQuote((current) => (current && current.id === quote.id ? { ...current, status } : current));
      } else {
        const data = await res.json();
        showToast(data.error || "Impossible de modifier le statut.", "error");
      }
    } catch {
      showToast("Erreur réseau.", "error");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingQuote) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/quotes?id=${deletingQuote.id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        showToast("Demande de devis supprimée.", "success");
        setDeletingQuote(null);
        setSelectedQuote(null);
        fetchQuotes();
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
  const filteredQuotes = quotes.filter((quote) =>
    (selectedStatus === 'ALL' || quote.status === selectedStatus) &&
    (q === "" ||
      quote.company.toLowerCase().includes(q) ||
      quote.contactName.toLowerCase().includes(q) ||
      quote.email.toLowerCase().includes(q) ||
      quote.phone.toLowerCase().includes(q))
  );

  const totalPages = Math.max(1, Math.ceil(filteredQuotes.length / itemsPerPage));
  const paginatedQuotes = filteredQuotes.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <>
      {/* Header */}
      <div className="row">
        <div className="col-12">
          <div className="mb-4">
            <h1 className="fs-3 mb-1 text-dark">Demandes de Devis</h1>
            <p className="mb-0 text-secondary">Suivez les demandes de cadeaux d&apos;entreprise et de commandes en volume</p>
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
                onClick={() => filterQuotes(opt.value)}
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
            placeholder="Rechercher par entreprise, contact, email..."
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
            {filteredQuotes.length === 0 ? (
              <p className="p-4 text-muted text-center mb-0">Aucune demande de devis trouvée.</p>
            ) : (
              <table className="table mb-0 text-nowrap table-hover">
                <thead className="table-light border-light">
                  <tr>
                    <th className="text-dark">Entreprise</th>
                    <th className="text-dark">Contact</th>
                    <th className="text-dark">Quantité</th>
                    <th className="text-dark">Budget</th>
                    <th className="text-dark">Reçue le</th>
                    <th className="text-dark">Statut</th>
                    <th className="text-dark text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="align-middle">
                  {paginatedQuotes.map((quote) => (
                    <tr key={quote.id}>
                      <td className="fw-bold text-dark">
                        <i className="ti ti-building me-2 text-primary"></i>
                        {quote.company}
                      </td>
                      <td>
                        <span className="fw-semibold text-dark d-block">{quote.contactName}</span>
                        <span className="text-secondary small">{quote.email}</span>
                      </td>
                      <td className="text-secondary">{quote.quantity ? `${quote.quantity} unités` : '—'}</td>
                      <td className="text-secondary">{quote.budget || '—'}</td>
                      <td className="text-secondary">
                        <i className="ti ti-calendar me-1"></i>
                        {formatDate(quote.createdAt)}
                      </td>
                      <td>
                        <span
                          className={`badge ${statusBadge[quote.status].className}`}
                          style={{ fontSize: "11px", padding: "5px 10px" }}
                        >
                          {statusBadge[quote.status].label}
                        </span>
                      </td>
                      <td className="text-center">
                        <button
                          onClick={() => setSelectedQuote(quote)}
                          className="btn btn-outline-primary btn-sm px-2 rounded-2 me-2 fw-semibold"
                          style={{ fontSize: "12px" }}
                        >
                          <i className="ti ti-eye me-1"></i> Détails
                        </button>
                        <span
                          onClick={() => setDeletingQuote(quote)}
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
                      Affichage de {(currentPage - 1) * itemsPerPage + 1} à {Math.min(currentPage * itemsPerPage, filteredQuotes.length)} sur {filteredQuotes.length} demandes
                    </td>
                    <td colSpan={5} className="border-bottom-0">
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

      {/* Détail Modal */}
      {selectedQuote && (
        <div
          className="modal show d-block"
          tabIndex={-1}
          role="dialog"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg" role="document">
            <div className="modal-content">
              {/* Header */}
              <div className="modal-header">
                <h5 className="modal-title text-dark fw-bold">
                  Demande de devis : {selectedQuote.company}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setSelectedQuote(null)}
                ></button>
              </div>

              {/* Body */}
              <div className="modal-body text-dark" style={{ maxHeight: "70vh", overflowY: "auto" }}>
                <div className="card p-3 bg-light border-0 mb-4 rounded-3">
                  <h6 className="fw-bold text-dark uppercase mb-3" style={{ fontSize: "12px", letterSpacing: "0.5px" }}>
                    <i className="ti ti-user text-primary me-2 fs-5 align-middle"></i>
                    Coordonnées
                  </h6>
                  <div className="row g-3 small">
                    <div className="col-12 col-sm-6">
                      <span className="text-secondary d-block">Entreprise</span>
                      <strong className="text-dark">{selectedQuote.company}</strong>
                    </div>
                    <div className="col-12 col-sm-6">
                      <span className="text-secondary d-block">Contact</span>
                      <strong className="text-dark">{selectedQuote.contactName}</strong>
                    </div>
                    <div className="col-12 col-sm-6">
                      <span className="text-secondary d-block">E-mail</span>
                      <a href={`mailto:${selectedQuote.email}`} className="fw-bold text-primary text-break">
                        <i className="ti ti-mail me-1"></i>{selectedQuote.email}
                      </a>
                    </div>
                    <div className="col-12 col-sm-6">
                      <span className="text-secondary d-block">Téléphone</span>
                      <a href={`tel:${selectedQuote.phone.replace(/[^\d+]/g, '')}`} className="fw-bold text-primary">
                        <i className="ti ti-phone me-1"></i>{selectedQuote.phone}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="card p-3 bg-light border-0 mb-4 rounded-3">
                  <h6 className="fw-bold text-dark uppercase mb-3" style={{ fontSize: "12px", letterSpacing: "0.5px" }}>
                    <i className="ti ti-gift text-primary me-2 fs-5 align-middle"></i>
                    Besoin
                  </h6>
                  <div className="row g-3 small">
                    <div className="col-12 col-sm-6">
                      <span className="text-secondary d-block">Quantité estimée</span>
                      <strong className="text-dark">{selectedQuote.quantity ?? 'Non précisée'}</strong>
                    </div>
                    <div className="col-12 col-sm-6">
                      <span className="text-secondary d-block">Budget</span>
                      <strong className="text-dark">{selectedQuote.budget || 'Non précisé'}</strong>
                    </div>
                    <div className="col-12 col-sm-6">
                      <span className="text-secondary d-block">Occasion</span>
                      <strong className="text-dark">{selectedQuote.occasion || 'Non précisée'}</strong>
                    </div>
                    <div className="col-12 col-sm-6">
                      <span className="text-secondary d-block">Date souhaitée</span>
                      <strong className="text-dark">{selectedQuote.deadline || 'Non précisée'}</strong>
                    </div>
                    <div className="col-12">
                      <span className="text-secondary d-block">Message</span>
                      <p className="text-dark mb-0" style={{ whiteSpace: "pre-line" }}>{selectedQuote.message}</p>
                    </div>
                    <div className="col-12">
                      <span className="text-secondary d-block">Reçue le</span>
                      <strong className="text-dark">
                        {new Date(selectedQuote.createdAt).toLocaleString('fr-FR', {
                          day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
                        })}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Statut */}
                <div>
                  <label htmlFor="quoteStatus" className="form-label text-dark fw-medium">
                    Statut de la demande
                  </label>
                  <select
                    id="quoteStatus"
                    className="form-select"
                    style={{ maxWidth: "250px" }}
                    value={selectedQuote.status}
                    disabled={updatingStatus}
                    onChange={(e) => handleChangeStatus(selectedQuote, e.target.value as QuoteStatus)}
                  >
                    <option value="NOUVEAU">Nouveau</option>
                    <option value="EN_COURS">En cours</option>
                    <option value="TRAITE">Traité</option>
                  </select>
                </div>
              </div>

              {/* Footer */}
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-danger me-auto"
                  onClick={() => setDeletingQuote(selectedQuote)}
                >
                  <i className="ti ti-trash me-1"></i> Supprimer
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSelectedQuote(null)}
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation de suppression Modal */}
      {deletingQuote && (
        <div
          className="modal show d-block"
          tabIndex={-1}
          role="dialog"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1070 }}
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title text-dark fw-bold">Supprimer la demande</h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setDeletingQuote(null)}
                ></button>
              </div>
              <div className="modal-body text-dark">
                <p className="mb-0">
                  Voulez-vous vraiment supprimer définitivement la demande de devis de <strong>{deletingQuote.company}</strong> ? Cette action est irréversible.
                </p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setDeletingQuote(null)}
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
