"use client";

import React, { useState, useEffect } from 'react';
import { useAdminToast } from '@/app/admin/toast-context';

interface PackagingOption {
  id: number;
  name: string;
  description: string | null;
  price: number;
  active: boolean;
  displayOrder: number;
}

export default function AdminPackagingPage() {
  const { showToast } = useAdminToast();
  const [packagings, setPackagings] = useState<PackagingOption[]>([]);
  const [filteredPackagings, setFilteredPackagings] = useState<PackagingOption[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modale du formulaire
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPackaging, setEditingPackaging] = useState<PackagingOption | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Champs du formulaire
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('0');
  const [displayOrder, setDisplayOrder] = useState('0');
  const [active, setActive] = useState(true);

  useEffect(() => {
    fetchPackagings();
  }, []);

  const fetchPackagings = async () => {
    try {
      const res = await fetch('/api/admin/packaging');
      if (res.ok) {
        const data = await res.json();
        const fresh = data.packagings || [];
        setPackagings(fresh);
        applyFilters(searchQuery, fresh);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (query: string, list: PackagingOption[] = packagings) => {
    if (query.trim() === "") {
      setFilteredPackagings(list);
    } else {
      const q = query.toLowerCase();
      setFilteredPackagings(list.filter(p =>
        p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q)
      ));
    }
    setCurrentPage(1);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    applyFilters(query);
  };

  const openAddModal = () => {
    setEditingPackaging(null);
    setName('');
    setDescription('');
    setPrice('0');
    // Placé par défaut après le dernier emballage
    const lastOrder = packagings.reduce((max, p) => Math.max(max, p.displayOrder), -1);
    setDisplayOrder(String(Math.min(9999, lastOrder + 1)));
    setActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (packaging: PackagingOption) => {
    setEditingPackaging(packaging);
    setName(packaging.name);
    setDescription(packaging.description || '');
    setPrice(packaging.price.toString());
    setDisplayOrder(packaging.displayOrder.toString());
    setActive(packaging.active);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      id: editingPackaging?.id,
      name,
      description,
      price: parseInt(price, 10),
      displayOrder: parseInt(displayOrder, 10) || 0,
      active,
    };

    const method = editingPackaging ? 'PUT' : 'POST';

    try {
      const res = await fetch('/api/admin/packaging', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setIsModalOpen(false);
        showToast(editingPackaging ? "Emballage modifié." : "Emballage créé.", "success");
        fetchPackagings();
      } else {
        const data = await res.json();
        showToast(data.error || 'Erreur lors de la sauvegarde.', 'error');
      }
    } catch {
      showToast('Erreur réseau.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (packaging: PackagingOption) => {
    const payload = {
      ...packaging,
      active: !packaging.active,
    };

    try {
      const res = await fetch('/api/admin/packaging', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        showToast("Statut mis à jour.", "success");
        fetchPackagings();
      } else {
        showToast("Impossible de modifier le statut.", "error");
      }
    } catch {
      showToast("Erreur réseau.", "error");
    }
  };

  const handleDelete = async (packagingId: number) => {
    if (!confirm("Voulez-vous vraiment supprimer cet emballage ? Les commandes passées gardent leur emballage.")) return;

    try {
      const res = await fetch(`/api/admin/packaging?id=${packagingId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        showToast("Emballage supprimé.", "success");
        fetchPackagings();
      } else {
        const data = await res.json();
        showToast(data.error || "Erreur lors de la suppression.", "error");
      }
    } catch {
      showToast("Erreur réseau.", "error");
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

  const totalPages = Math.max(1, Math.ceil(filteredPackagings.length / itemsPerPage));
  const paginatedPackagings = filteredPackagings.slice(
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
              <h1 className="fs-3 mb-1 text-dark">Emballages</h1>
              <p className="mb-0 text-secondary">Options d&apos;emballage cadeau proposées au client, avec leur supplément</p>
            </div>
            <div>
              <button onClick={openAddModal} className="btn btn-primary">
                <i className="ti ti-plus me-1"></i> Nouvel Emballage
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
            placeholder="Rechercher un emballage..."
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
            {filteredPackagings.length === 0 ? (
              <p className="p-4 text-muted text-center mb-0">Aucun emballage trouvé.</p>
            ) : (
              <table className="table mb-0 text-nowrap table-hover">
                <thead className="table-light border-light">
                  <tr>
                    <th className="text-dark">Ordre</th>
                    <th className="text-dark">Nom</th>
                    <th className="text-dark">Description</th>
                    <th className="text-dark">Supplément</th>
                    <th className="text-dark">Statut</th>
                    <th className="text-dark text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="align-middle">
                  {paginatedPackagings.map((packaging) => (
                    <tr key={packaging.id}>
                      <td className="text-secondary fw-semibold">{packaging.displayOrder}</td>
                      <td className="fw-bold text-primary">
                        <i className="ti ti-gift text-[18px] me-2"></i>
                        {packaging.name}
                      </td>
                      <td className="text-secondary text-wrap" style={{ maxWidth: "320px" }}>
                        {packaging.description || '—'}
                      </td>
                      <td className="fw-bold text-dark">
                        {packaging.price > 0 ? `${packaging.price.toLocaleString('fr-FR')} FCFA` : 'Gratuit'}
                      </td>
                      <td>
                        <button
                          onClick={() => handleToggleActive(packaging)}
                          className={`badge border cursor-pointer ${
                            packaging.active ? 'status-success-badge' : 'status-danger-badge'
                          }`}
                          style={{ fontSize: "11px", padding: "5px 10px", backgroundColor: "transparent" }}
                        >
                          {packaging.active ? 'Actif' : 'Inactif'}
                        </button>
                      </td>
                      <td className="text-center">
                        <span
                          onClick={() => openEditModal(packaging)}
                          className="text-primary me-3 cursor-pointer"
                          title="Modifier"
                        >
                          <i className="ti ti-edit fs-5"></i>
                        </span>
                        <span
                          onClick={() => handleDelete(packaging.id)}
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
                      Affichage de {(currentPage - 1) * itemsPerPage + 1} à {Math.min(currentPage * itemsPerPage, filteredPackagings.length)} sur {filteredPackagings.length} emballages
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
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              {/* Header */}
              <div className="modal-header">
                <h5 className="modal-title text-dark fw-bold">
                  {editingPackaging ? "Modifier l'Emballage" : 'Ajouter un Emballage'}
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
                <div className="modal-body text-dark">
                  {/* Nom */}
                  <div className="mb-3">
                    <label htmlFor="packagingName" className="form-label text-dark fw-medium">
                      Nom *
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="packagingName"
                      placeholder="Ex: Boîte cadeau premium"
                      required
                      maxLength={60}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  {/* Description */}
                  <div className="mb-3">
                    <label htmlFor="packagingDescription" className="form-label text-dark fw-medium">
                      Description
                    </label>
                    <textarea
                      className="form-control"
                      id="packagingDescription"
                      rows={2}
                      placeholder="Ex: Boîte rigide avec ruban et carte"
                      maxLength={200}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    ></textarea>
                    <div className="form-text text-muted">{description.length}/200</div>
                  </div>

                  {/* Prix */}
                  <div className="mb-3">
                    <label htmlFor="packagingPrice" className="form-label text-dark fw-medium">
                      Supplément par article (FCFA) *
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      id="packagingPrice"
                      placeholder="0 pour gratuit"
                      required
                      min={0}
                      max={1000000}
                      step={1}
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                    />
                  </div>

                  {/* Ordre d'affichage */}
                  <div className="mb-3">
                    <label htmlFor="packagingOrder" className="form-label text-dark fw-medium">
                      Ordre d&apos;affichage
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      id="packagingOrder"
                      min={0}
                      max={9999}
                      step={1}
                      value={displayOrder}
                      onChange={(e) => setDisplayOrder(e.target.value)}
                    />
                  </div>

                  {/* Active */}
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="packagingActive"
                      checked={active}
                      onChange={(e) => setActive(e.target.checked)}
                    />
                    <label className="form-check-label text-secondary" htmlFor="packagingActive">
                      Proposer immédiatement cet emballage aux clients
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
    </>
  );
}
