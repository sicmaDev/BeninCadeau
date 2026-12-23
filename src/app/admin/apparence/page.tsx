"use client";

import React, { useEffect, useState } from "react";
import { useAdminToast } from "@/app/admin/toast-context";
import {
  DEFAULT_FESTIVE_THEME,
  type FestiveThemeConfig,
} from "@/utils/festive-theme";
import { SantaHatSvg } from "@/components/ChristmasEffects";

const SUB_OPTIONS: {
  key: keyof Omit<FestiveThemeConfig, "christmasEnabled">;
  label: string;
  description: string;
  icon: string;
}[] = [
  {
    key: "logoHat",
    label: "Chapeau de Noël sur le logo",
    description:
      "Ajoute un bonnet de Père Noël et un léger éclat doré sur le logo Bénin Cadeau (barre de navigation et pied de page).",
    icon: "ti ti-christmas-tree",
  },
  {
    key: "heroChristmas",
    label: "Illustration & badge de Noël dans la section Hero",
    description:
      "Remplace l'illustration d'accueil par un sapin décoré avec cadeaux et affiche un badge « Spécial Noël ».",
    icon: "ti ti-gift",
  },
  {
    key: "snowfall",
    label: "Flocons de neige légers",
    description:
      "Affiche une chute de neige douce et fluide sur la boutique sans gêner la navigation ni les clics.",
    icon: "ti ti-snowflake",
  },
  {
    key: "garland",
    label: "Guirlande lumineuse sous le menu",
    description:
      "Suspend une fine guirlande de petites lumières scintillantes sous la barre de navigation.",
    icon: "ti ti-sparkles",
  },
  {
    key: "announcementBanner",
    label: "Bandeau d'annonce festif",
    description:
      "Ajoute une touche « Joyeuses fêtes ! » et un dégradé festif sur le bandeau supérieur.",
    icon: "ti ti-speakerphone",
  },
];

export default function AdminApparencePage() {
  const { showToast } = useAdminToast();
  const [theme, setTheme] = useState<FestiveThemeConfig>(DEFAULT_FESTIVE_THEME);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchTheme = async () => {
      try {
        const res = await fetch("/api/admin/settings/theme", {
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.theme) setTheme(data.theme);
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

  const persistTheme = async (next: FestiveThemeConfig, message: string) => {
    const previous = theme;
    setTheme(next);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings/theme", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setTheme(previous);
        showToast(data.error || "Erreur lors de l'enregistrement.", "error");
      } else {
        const data = await res.json();
        if (data?.theme) setTheme(data.theme);
        showToast(message, "success");
      }
    } catch {
      setTheme(previous);
      showToast("Erreur réseau lors de l'enregistrement.", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleMaster = () => {
    const enabled = !theme.christmasEnabled;
    persistTheme(
      { ...theme, christmasEnabled: enabled },
      enabled
        ? "Mode Noël activé sur la boutique !"
        : "Mode Noël désactivé. La boutique est revenue à son état normal."
    );
  };

  const toggleSubOption = (
    key: keyof Omit<FestiveThemeConfig, "christmasEnabled">
  ) => {
    const next = { ...theme, [key]: !theme[key] };
    persistTheme(next, "Préférences du thème de Noël mises à jour.");
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  return (
    <div className="container-fluid px-0">
      {/* En-tête */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Apparence &amp; Thème festif</h4>
          <p className="text-muted mb-0" style={{ fontSize: "14px" }}>
            Activez ou désactivez l&apos;habillage de Noël de la boutique en un clic.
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

      <div className="row g-4">
        {/* Colonne principale : Interrupteur principal + sous-options */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start gap-3">
                <div className="d-flex align-items-start gap-3">
                  <div
                    className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                    style={{
                      width: 48,
                      height: 48,
                      background: theme.christmasEnabled
                        ? "rgba(224, 53, 43, 0.12)"
                        : "rgba(26, 43, 109, 0.08)",
                      color: theme.christmasEnabled ? "#E0352B" : "#1A2B6D",
                      fontSize: "24px",
                    }}
                  >
                    <i className="ti ti-christmas-tree"></i>
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h5 className="fw-bold mb-0">Mode Noël</h5>
                      <span
                        className={`badge rounded-pill ${
                          theme.christmasEnabled
                            ? "bg-success-subtle text-success"
                            : "bg-secondary-subtle text-secondary"
                        }`}
                      >
                        {theme.christmasEnabled ? "Activé" : "Désactivé"}
                      </span>
                    </div>
                    <p className="text-muted mb-0" style={{ fontSize: "14px" }}>
                      Lorsqu&apos;il est désactivé, tous les effets et décorations de Noël
                      disparaissent instantanément et la boutique retrouve son apparence
                      habituelle.
                    </p>
                  </div>
                </div>

                <div className="form-check form-switch m-0">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    id="christmasMasterSwitch"
                    checked={theme.christmasEnabled}
                    disabled={saving}
                    onChange={toggleMaster}
                    style={{ width: "3.2rem", height: "1.65rem", cursor: "pointer" }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Options détaillées */}
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
              <h6 className="fw-bold mb-0">Éléments du thème de Noël</h6>
              {saving && (
                <span className="text-muted small d-inline-flex align-items-center gap-1">
                  <span className="spinner-border spinner-border-sm" /> Enregistrement...
                </span>
              )}
            </div>
            <div
              className="card-body p-0"
              style={{ opacity: theme.christmasEnabled ? 1 : 0.55 }}
            >
              <div className="list-group list-group-flush">
                {SUB_OPTIONS.map((opt) => (
                  <label
                    key={opt.key}
                    htmlFor={`opt-${opt.key}`}
                    className="list-group-item d-flex justify-content-between align-items-center gap-3 px-4 py-3"
                    style={{
                      cursor: theme.christmasEnabled ? "pointer" : "not-allowed",
                    }}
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
                        <div className="text-muted" style={{ fontSize: "13px" }}>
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
                        disabled={!theme.christmasEnabled || saving}
                        onChange={() => toggleSubOption(opt.key)}
                        style={{ width: "2.6rem", height: "1.35rem", cursor: "pointer" }}
                      />
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Colonne Aperçu */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white border-bottom py-3 px-4">
              <h6 className="fw-bold mb-0">Aperçu en direct</h6>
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
                  {theme.christmasEnabled && theme.logoHat && (
                    <SantaHatSvg className="position-absolute -top-[10%] left-0 w-[88%] -rotate-[8deg]" />
                  )}
                </span>
                <div>
                  <div className="fw-bold" style={{ color: "#1A2B6D", fontSize: "18px" }}>
                    Bénin Cadeau
                  </div>
                  <div className="text-muted" style={{ fontSize: "12px" }}>
                    {theme.christmasEnabled && theme.logoHat
                      ? "Version Noël avec chapeau"
                      : "Version classique"}
                  </div>
                </div>
              </div>

              {/* Aperçu de l'illustration Hero */}
              <p className="text-uppercase text-muted fw-semibold mb-2" style={{ fontSize: "11px" }}>
                Illustration de la section Hero
              </p>
              <div
                className="rounded-3 p-4 text-center position-relative overflow-hidden"
                style={{
                  background: "linear-gradient(135deg, #131B52 0%, #1A2B6D 100%)",
                }}
              >
                <img
                  src={
                    theme.christmasEnabled && theme.heroChristmas
                      ? "/illustrations/hero-christmas.svg"
                      : "/illustrations/hero-gift.svg"
                  }
                  alt="Aperçu illustration Hero"
                  style={{ height: 180, width: "auto", objectFit: "contain" }}
                />
                <div className="mt-2 text-white-50" style={{ fontSize: "12px" }}>
                  {theme.christmasEnabled && theme.heroChristmas
                    ? "Illustration de Noël (sapin & cadeaux)"
                    : "Illustration standard"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
