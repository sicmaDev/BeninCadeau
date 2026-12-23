"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useAdminToast } from "@/app/admin/toast-context";
import {
  DEFAULT_FESTIVE_THEME,
  FESTIVAL_IDS,
  FESTIVALS,
  resolveActiveFestival,
  validateFestiveTheme,
  type FestivalId,
  type FestiveThemeConfig,
} from "@/utils/festive-theme";
import { FestivalLogoOverlay } from "@/components/ChristmasEffects";

const VISUAL_OPTIONS: {
  key: "logoDecoration" | "heroTheme" | "particles" | "garland" | "announcementBanner";
  label: string;
  description: string;
  icon: string;
}[] = [
  {
    key: "logoDecoration",
    label: "Décoration sur le logo",
    description: "Ajoute l'ornement de la fête active sur le logo Bénin Cadeau (navbar et pied de page).",
    icon: "ti ti-sparkles",
  },
  {
    key: "heroTheme",
    label: "Illustration & badge dans la section Hero",
    description: "Remplace l'illustration d'accueil par le visuel de la fête active et adapte le badge.",
    icon: "ti ti-gift",
  },
  {
    key: "particles",
    label: "Particules interactives (neige, cœurs, confettis, pétales)",
    description: "Effet animé fluide qui réagit au passage du curseur sans gêner les clics.",
    icon: "ti ti-snowflake",
  },
  {
    key: "garland",
    label: "Guirlande lumineuse sous le menu",
    description: "Fine guirlande lumineuse aux couleurs de la fête active sous la barre de navigation.",
    icon: "ti ti-bulb",
  },
  {
    key: "announcementBanner",
    label: "Bandeau d'annonce festif",
    description: "Affiche le message de vœux et le dégradé de couleur de la fête dans le bandeau supérieur.",
    icon: "ti ti-speakerphone",
  },
];

export default function AdminApparencePage() {
  const { showToast } = useAdminToast();
  const [theme, setTheme] = useState<FestiveThemeConfig>(DEFAULT_FESTIVE_THEME);
  const [previewId, setPreviewId] = useState<FestivalId | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchTheme = async () => {
      try {
        const res = await fetch("/api/admin/settings/theme", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data?.theme) {
            setTheme(data.theme);
            const resolved = resolveActiveFestival(data.theme);
            setPreviewId(resolved.festival ?? "christmas");
          }
        } else {
          showToast("Impossible de charger les paramètres d'apparence.", "error");
        }
      } catch {
        showToast("Erreur réseau lors du chargement.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchTheme();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resolved = useMemo(() => resolveActiveFestival(theme), [theme]);
  const liveValidationError = useMemo(() => validateFestiveTheme(theme), [theme]);

  const persistTheme = async (next: FestiveThemeConfig, successMessage: string) => {
    const validationError = validateFestiveTheme(next);
    if (validationError) {
      showToast(validationError, "error");
      return false;
    }

    const previous = theme;
    setTheme(next);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings/theme", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTheme(previous);
        showToast(data.error || "Erreur lors de l'enregistrement.", "error");
        return false;
      }
      if (data?.theme) setTheme(data.theme);
      showToast(successMessage, "success");
      return true;
    } catch {
      setTheme(previous);
      showToast("Erreur réseau lors de l'enregistrement.", "error");
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Activation manuelle EXCLUSIVE : une seule fête active à la fois
  const toggleManualFestival = (id: FestivalId) => {
    const isAlreadyActive = theme.manualFestival === id;
    const nextManual: FestivalId | null = isAlreadyActive ? null : id;
    setPreviewId(nextManual ?? id);
    persistTheme(
      { ...theme, manualFestival: nextManual },
      nextManual
        ? `Thème « ${FESTIVALS[nextManual].name} » activé sur la boutique (les autres sont désactivés).`
        : `Activation manuelle retirée. La boutique suit la planification ou son état normal.`
    );
  };

  const disableAllManual = () => {
    persistTheme(
      { ...theme, manualFestival: null },
      "Activation manuelle désactivée."
    );
  };

  const updateScheduleField = (
    id: FestivalId,
    field: "enabled" | "startDate" | "endDate",
    value: boolean | string
  ) => {
    setTheme((prev) => ({
      ...prev,
      schedules: {
        ...prev.schedules,
        [id]: {
          ...prev.schedules[id],
          [field]: value,
        },
      },
    }));
  };

  const saveSchedules = () => {
    persistTheme(theme, "Planifications des fêtes enregistrées avec succès.");
  };

  const toggleVisualOption = (
    key: "logoDecoration" | "heroTheme" | "particles" | "garland" | "announcementBanner"
  ) => {
    const next = { ...theme, [key]: !theme[key] };
    persistTheme(next, "Options visuelles mises à jour.");
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  const currentPreviewMeta = previewId ? FESTIVALS[previewId] : null;

  return (
    <div className="container-fluid px-0">
      {/* En-tête */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Apparence &amp; Thèmes de fêtes</h4>
          <p className="text-muted mb-0" style={{ fontSize: "14px" }}>
            Activez un thème manuellement ou planifiez les dates de chaque fête. Une seule fête peut
            être active à la fois.
          </p>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-2"
        >
          <i className="ti ti-external-link"></i>
          Voir la boutique
        </a>
      </div>

      {/* Statut actuel en direct */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-3 px-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="d-flex align-items-center gap-3">
            <div
              className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
              style={{
                width: 44,
                height: 44,
                background: resolved.festival
                  ? `${FESTIVALS[resolved.festival].accentColor}1A`
                  : "rgba(26, 43, 109, 0.08)",
                color: resolved.festival
                  ? FESTIVALS[resolved.festival].accentColor
                  : "#1A2B6D",
                fontSize: "22px",
              }}
            >
              <i
                className={
                  resolved.festival ? FESTIVALS[resolved.festival].iconClass : "ti ti-sparkles"
                }
              ></i>
            </div>
            <div>
              <div className="fw-bold" style={{ fontSize: "15px" }}>
                {resolved.festival ? (
                  <>
                    Thème actif sur la boutique :{" "}
                    <span style={{ color: FESTIVALS[resolved.festival].accentColor }}>
                      {FESTIVALS[resolved.festival].name}
                    </span>
                  </>
                ) : (
                  "Boutique en mode normal (aucune fête active)"
                )}
              </div>
              <div className="text-muted" style={{ fontSize: "13px" }}>
                {resolved.source === "manual" &&
                  "Activé manuellement (prioritaire sur les planifications)."}
                {resolved.source === "scheduled" &&
                  "Activé automatiquement selon la plage de dates planifiée."}
                {resolved.source === "none" &&
                  "Activez une fête ci-dessous ou programmez ses dates."}
              </div>
            </div>
          </div>

          {theme.manualFestival && (
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              disabled={saving}
              onClick={disableAllManual}
            >
              Revenir au mode normal / planifié
            </button>
          )}
        </div>
      </div>

      {liveValidationError && (
        <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" role="alert">
          <i className="ti ti-alert-triangle" style={{ fontSize: "18px" }}></i>
          <span style={{ fontSize: "13.5px" }}>{liveValidationError}</span>
        </div>
      )}

      <div className="row g-4">
        {/* Colonne gauche : Les 6 fêtes + Planification + Options visuelles */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-white border-bottom py-3 px-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div>
                <h6 className="fw-bold mb-0">Fêtes disponibles &amp; planification par dates</h6>
                <small className="text-muted">
                  Exclusivité stricte : impossible d&apos;activer ou de planifier deux fêtes sur les
                  mêmes dates.
                </small>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                disabled={saving || Boolean(liveValidationError)}
                onClick={saveSchedules}
              >
                {saving ? (
                  <span className="spinner-border spinner-border-sm" />
                ) : (
                  <i className="ti ti-device-floppy"></i>
                )}
                Enregistrer les dates
              </button>
            </div>

            <div className="card-body p-0">
              <div className="list-group list-group-flush">
                {FESTIVAL_IDS.map((id) => {
                  const meta = FESTIVALS[id];
                  const schedule = theme.schedules[id];
                  const isManual = theme.manualFestival === id;
                  const isScheduledActive =
                    resolved.source === "scheduled" && resolved.festival === id;

                  return (
                    <div
                      key={id}
                      className="list-group-item px-4 py-3"
                      style={{
                        background:
                          previewId === id ? "rgba(26, 43, 109, 0.025)" : undefined,
                      }}
                    >
                      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
                        <div
                          className="d-flex align-items-start gap-3 flex-grow-1"
                          style={{ cursor: "pointer" }}
                          onClick={() => setPreviewId(id)}
                        >
                          <div
                            className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 mt-1"
                            style={{
                              width: 40,
                              height: 40,
                              background: `${meta.accentColor}18`,
                              color: meta.accentColor,
                              fontSize: "20px",
                            }}
                          >
                            <i className={meta.iconClass}></i>
                          </div>
                          <div>
                            <div className="d-flex flex-wrap align-items-center gap-2">
                              <span className="fw-bold" style={{ fontSize: "14.5px" }}>
                                {meta.name}
                              </span>
                              <span className="badge bg-light text-muted border fw-normal">
                                {meta.shortPeriod}
                              </span>
                              {isManual && (
                                <span className="badge bg-success-subtle text-success rounded-pill">
                                  Active (manuel)
                                </span>
                              )}
                              {isScheduledActive && (
                                <span className="badge bg-primary-subtle text-primary rounded-pill">
                                  Active (planifiée)
                                </span>
                              )}
                            </div>
                            <p className="text-muted mb-0 mt-1" style={{ fontSize: "12.5px" }}>
                              {meta.description}
                            </p>
                          </div>
                        </div>

                        <div className="d-flex align-items-center gap-2 flex-shrink-0">
                          <button
                            type="button"
                            className="btn btn-light btn-sm border"
                            onClick={() => setPreviewId(id)}
                            title="Aperçu"
                          >
                            <i className="ti ti-eye"></i>
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => toggleManualFestival(id)}
                            className={`btn btn-sm ${
                              isManual ? "btn-danger" : "btn-outline-primary"
                            }`}
                          >
                            {isManual ? "Désactiver" : "Activer"}
                          </button>
                        </div>
                      </div>

                      {/* Planification des dates pour cette fête */}
                      <div className="mt-3 pt-2 border-top d-flex flex-wrap align-items-center gap-3">
                        <div className="form-check form-switch m-0">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            role="switch"
                            id={`sched-${id}`}
                            checked={schedule.enabled}
                            disabled={saving}
                            onChange={(e) =>
                              updateScheduleField(id, "enabled", e.target.checked)
                            }
                            style={{ cursor: "pointer" }}
                          />
                          <label
                            className="form-check-label small fw-medium"
                            htmlFor={`sched-${id}`}
                            style={{ cursor: "pointer" }}
                          >
                            Planifier
                          </label>
                        </div>

                        <div className="d-flex flex-wrap align-items-center gap-2">
                          <label className="small text-muted mb-0" htmlFor={`start-${id}`}>
                            Du
                          </label>
                          <input
                            id={`start-${id}`}
                            type="date"
                            className="form-control form-control-sm"
                            style={{ width: "145px" }}
                            value={schedule.startDate}
                            disabled={!schedule.enabled || saving}
                            onChange={(e) =>
                              updateScheduleField(id, "startDate", e.target.value)
                            }
                          />
                          <label className="small text-muted mb-0" htmlFor={`end-${id}`}>
                            au
                          </label>
                          <input
                            id={`end-${id}`}
                            type="date"
                            className="form-control form-control-sm"
                            style={{ width: "145px" }}
                            value={schedule.endDate}
                            min={schedule.startDate || undefined}
                            disabled={!schedule.enabled || saving}
                            onChange={(e) =>
                              updateScheduleField(id, "endDate", e.target.value)
                            }
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Options visuelles globales */}
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white border-bottom py-3 px-4">
              <h6 className="fw-bold mb-0">Éléments affichés lorsqu&apos;une fête est active</h6>
            </div>
            <div className="card-body p-0">
              <div className="list-group list-group-flush">
                {VISUAL_OPTIONS.map((opt) => (
                  <label
                    key={opt.key}
                    htmlFor={`opt-${opt.key}`}
                    className="list-group-item d-flex justify-content-between align-items-center gap-3 px-4 py-3"
                    style={{ cursor: "pointer" }}
                  >
                    <div className="d-flex align-items-start gap-3">
                      <i
                        className={`${opt.icon} mt-1`}
                        style={{ fontSize: "20px", color: "#1A2B6D" }}
                      ></i>
                      <div>
                        <div className="fw-semibold" style={{ fontSize: "14px" }}>
                          {opt.label}
                        </div>
                        <div className="text-muted" style={{ fontSize: "12.5px" }}>
                          {opt.description}
                        </div>
                      </div>
                    </div>
                    <div className="form-check form-switch m-0 flex-shrink-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        id={`opt-${opt.key}`}
                        checked={theme[opt.key]}
                        disabled={saving}
                        onChange={() => toggleVisualOption(opt.key)}
                        style={{ width: "2.6rem", height: "1.35rem", cursor: "pointer" }}
                      />
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Colonne droite : Aperçu en direct */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm position-sticky" style={{ top: "84px" }}>
            <div className="card-header bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
              <h6 className="fw-bold mb-0">
                Aperçu : {currentPreviewMeta ? currentPreviewMeta.name : "Boutique normale"}
              </h6>
              <select
                className="form-select form-select-sm"
                style={{ width: "auto" }}
                value={previewId ?? ""}
                onChange={(e) =>
                  setPreviewId((e.target.value || null) as FestivalId | null)
                }
              >
                <option value="">Boutique normale</option>
                {FESTIVAL_IDS.map((id) => (
                  <option key={id} value={id}>
                    {FESTIVALS[id].name}
                  </option>
                ))}
              </select>
            </div>
            <div className="card-body p-4">
              {/* Aperçu du logo */}
              <p className="text-uppercase text-muted fw-semibold mb-2" style={{ fontSize: "11px" }}>
                Logo dans la barre de navigation
              </p>
              <div className="rounded-3 border bg-white p-3 d-flex align-items-center gap-3 mb-4">
                <span
                  className="position-relative d-inline-flex align-items-center justify-content-center"
                  style={{ width: 52, height: 52 }}
                >
                  <img
                    src="/1-19.png"
                    alt="Bénin Cadeau"
                    style={{ width: "100%", height: "100%", objectFit: "contain" }}
                  />
                  {currentPreviewMeta && theme.logoDecoration && (
                    <FestivalLogoOverlay festival={currentPreviewMeta.id} />
                  )}
                </span>
                <div>
                  <div className="fw-bold" style={{ color: "#1A2B6D", fontSize: "18px" }}>
                    Bénin Cadeau
                  </div>
                  <div className="text-muted" style={{ fontSize: "12px" }}>
                    {currentPreviewMeta && theme.logoDecoration
                      ? currentPreviewMeta.logoLabel
                      : "Logo classique"}
                  </div>
                </div>
              </div>

              {/* Aperçu de l'illustration Hero */}
              <p className="text-uppercase text-muted fw-semibold mb-2" style={{ fontSize: "11px" }}>
                Illustration de la section Hero
              </p>
              <div
                className="rounded-3 p-4 text-center position-relative overflow-hidden mb-3"
                style={{
                  background: "linear-gradient(135deg, #131B52 0%, #1A2B6D 100%)",
                }}
              >
                <img
                  src={
                    currentPreviewMeta && theme.heroTheme
                      ? currentPreviewMeta.heroIllustration
                      : "/illustrations/hero-gift.svg"
                  }
                  alt="Aperçu illustration Hero"
                  style={{ height: 185, width: "auto", objectFit: "contain" }}
                />
                <div className="mt-2 text-white-50" style={{ fontSize: "12px" }}>
                  {currentPreviewMeta && theme.heroTheme
                    ? currentPreviewMeta.heroBadge
                    : "Illustration standard"}
                </div>
              </div>

              {currentPreviewMeta && (
                <div className="small text-muted">
                  <div>
                    <strong>Particules :</strong> {currentPreviewMeta.particlesLabel}
                  </div>
                  <div>
                    <strong>Bandeau :</strong> {currentPreviewMeta.bannerGreeting}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
