"use client";

import React, { useState, useEffect } from 'react';
import { useAdminToast } from '@/app/admin/toast-context';

interface Faq {
  id: number;
  question: string;
  answer: string;
  category: string;
  displayOrder: number;
  active: boolean;
}

export default function AdminFaqPage() {
  const { showToast } = useAdminToast();
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Form Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<Faq | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [category, setCategory] = useState('Général');
  const [displayOrder, setDisplayOrder] = useState('0');
  const [active, setActive] = useState(true);

  // Confirmation de suppression
  const [deletingFaq, setDeletingFaq] = useState<Faq | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchFaqs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchFaqs = async () => {
    try {
      const res = await fetch('/api/admin/faq');
      if (res.ok) {
        const data = await res.json();
        setFaqs(data.faqs || []);
      } else {
        showToast("Erreur lors du chargement de la FAQ.", "error");
      }
    } catch (e) {
      console.error(e);
      showToast("Erreur lors du chargement de la FAQ.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const openAddModal = () => {
    setEditingFaq(null);
    setQuestion('');
    setAnswer('');
    setCategory('Général');
    setDisplayOrder('0');
    setActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (faq: Faq) => {
    setEditingFaq(faq);
    setQuestion(faq.question);
    setAnswer(faq.answer);
    setCategory(faq.category);
    setDisplayOrder(faq.displayOrder.toString());
    setActive(faq.active);
    setIsModalOpen(true);
  };

  const saveFaq = async (payload: Record<string, unknown>, method: 'POST' | 'PUT') => {
    const res = await fetch('/api/admin/faq', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, error: data.error as string | undefined };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const result = await saveFaq({
        id: editingFaq?.id,
        question,
        answer,
        category,
        displayOrder: parseInt(displayOrder, 10) || 0,
        active,
      }, editingFaq ? 'PUT' : 'POST');

      if (result.ok) {
        setIsModalOpen(false);
        showToast(editingFaq ? "Question modifiée." : "Question ajoutée.", "success");
        fetchFaqs();
      } else {
        showToast(result.error || 'Erreur lors de la sauvegarde.', 'error');
      }
    } catch {
      showToast('Erreur réseau.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (faq: Faq) => {
    try {
      const result = await saveFaq({ ...faq, active: !faq.active }, 'PUT');
      if (result.ok) {
        showToast("Statut mis à jour.", "success");
        fetchFaqs();
      } else {
        showToast(result.error || "Impossible de modifier le statut.", "error");
      }
    } catch {
      showToast("Erreur réseau.", "error");
    }
  };

  const handleDelete = async () => {
    if (!deletingFaq) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/faq?id=${deletingFaq.id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        showToast("Question supprimée.", "success");
        setDeletingFaq(null);
        fetchFaqs();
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
  const filteredFaqs = q === ""
    ? faqs
    : faqs.filter(f =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
      );

  // Catégories déjà utilisées, proposées dans le formulaire
  const categories = [...new Set(faqs.map((f) => f.category))];

  const totalPages = Math.max(1, Math.ceil(filteredFaqs.length / itemsPerPage));
  const paginatedFaqs = filteredFaqs.slice(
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
              <h1 className="fs-3 mb-1 text-dark">FAQ</h1>
              <p className="mb-0 text-secondary">Gérez les questions fréquentes affichées sur le site, classées par catégorie</p>
            </div>
            <div>
              <button onClick={openAddModal} className="btn btn-primary">
                <i className="ti ti-plus me-1"></i> Nouvelle Question
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* FILTER & SEARCH */}
      <div className="row mb-3 justify-content-end">
        <div className="col-12 col-md-4">
          <input
            type="text"
            className="form-control"
            placeholder="Rechercher une question..."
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
            {filteredFaqs.length === 0 ? (
              <p className="p-4 text-muted text-center mb-0">Aucune question trouvée.</p>
            ) : (
              <table className="table mb-0 text-nowrap table-hover">
                <thead className="table-light border-light">
                  <tr>
                    <th className="text-dark">Ordre</th>
                    <th className="text-dark">Catégorie</th>
                    <th className="text-dark">Question</th>
                    <th className="text-dark">Réponse</th>
                    <th className="text-dark">Statut</th>
                    <th className="text-dark text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="align-middle">
                  {paginatedFaqs.map((faq) => (
                    <tr key={faq.id}>
                      <td className="text-secondary fw-semibold">{faq.displayOrder}</td>
                      <td>
                        <span
                          className="badge bg-primary bg-opacity-10 text-primary border border-primary"
                          style={{ fontSize: "11px", padding: "5px 10px" }}
                        >
                          {faq.category}
                        </span>
                      </td>
                      <td
                        className="fw-bold text-dark"
                        style={{ maxWidth: "320px", overflow: "hidden", textOverflow: "ellipsis" }}
                        title={faq.question}
                      >
                        {faq.question}
                      </td>
                      <td
                        className="text-secondary"
                        style={{ maxWidth: "320px", overflow: "hidden", textOverflow: "ellipsis" }}
                        title={faq.answer}
                      >
                        {faq.answer}
                      </td>
                      <td>
                        <span
                          onClick={() => handleToggleActive(faq)}
                          className={`badge cursor-pointer ${
                            faq.active ? 'status-success-badge' : 'status-danger-badge'
                          }`}
                          style={{ fontSize: "11px", padding: "5px 10px" }}
                        >
                          {faq.active ? 'Visible' : 'Masquée'}
                        </span>
                      </td>
                      <td className="text-center">
                        <span
                          onClick={() => openEditModal(faq)}
                          className="text-primary me-3 cursor-pointer"
                          title="Modifier"
                        >
                          <i className="ti ti-edit fs-5"></i>
                        </span>
                        <span
                          onClick={() => setDeletingFaq(faq)}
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
                      Affichage de {(currentPage - 1) * itemsPerPage + 1} à {Math.min(currentPage * itemsPerPage, filteredFaqs.length)} sur {filteredFaqs.length} questions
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

      {/* Modal */}
      {isModalOpen && (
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
                  {editingFaq ? 'Modifier la Question' : 'Ajouter une Question'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setIsModalOpen(false)}
                ></button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit}>
                <div className="modal-body text-dark" style={{ maxHeight: "70vh", overflowY: "auto" }}>
                  {/* Question */}
                  <div className="mb-3">
                    <label htmlFor="faqQuestion" className="form-label text-dark fw-medium">
                      Question *
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="faqQuestion"
                      placeholder="Ex: Quels sont les délais de livraison ?"
                      required
                      maxLength={191}
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                    />
                  </div>

                  {/* Answer */}
                  <div className="mb-3">
                    <label htmlFor="faqAnswer" className="form-label text-dark fw-medium">
                      Réponse *
                    </label>
                    <textarea
                      className="form-control"
                      id="faqAnswer"
                      rows={5}
                      required
                      maxLength={2000}
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                    ></textarea>
                    <small className="text-secondary d-block mt-1 text-end">{answer.length}/2000</small>
                  </div>

                  <div className="row">
                    {/* Category */}
                    <div className="col-12 col-md-8 mb-3">
                      <label htmlFor="faqCategory" className="form-label text-dark fw-medium">
                        Catégorie *
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="faqCategory"
                        list="faqCategories"
                        placeholder="Ex: Livraison"
                        required
                        maxLength={40}
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                      />
                      <datalist id="faqCategories">
                        {categories.map((c) => (
                          <option key={c} value={c} />
                        ))}
                      </datalist>
                    </div>

                    {/* Display Order */}
                    <div className="col-12 col-md-4 mb-3">
                      <label htmlFor="faqOrder" className="form-label text-dark fw-medium">
                        Ordre d&apos;affichage *
                      </label>
                      <input
                        type="number"
                        className="form-control"
                        id="faqOrder"
                        min={0}
                        max={9999}
                        required
                        value={displayOrder}
                        onChange={(e) => setDisplayOrder(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Active */}
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="faqActive"
                      checked={active}
                      onChange={(e) => setActive(e.target.checked)}
                    />
                    <label className="form-check-label text-secondary" htmlFor="faqActive">
                      Afficher cette question sur le site
                    </label>
                  </div>
                </div>

                {/* Footer */}
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Annuler
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting && <span className="spinner-border spinner-border-sm me-1" role="status"></span>}
                    Sauvegarder
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation de suppression Modal */}
      {deletingFaq && (
        <div
          className="modal show d-block"
          tabIndex={-1}
          role="dialog"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1070 }}
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title text-dark fw-bold">Supprimer la question</h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setDeletingFaq(null)}
                ></button>
              </div>
              <div className="modal-body text-dark">
                <p className="mb-0">
                  Voulez-vous vraiment supprimer la question <strong>« {deletingFaq.question} »</strong> ? Cette action est irréversible.
                </p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setDeletingFaq(null)}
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
