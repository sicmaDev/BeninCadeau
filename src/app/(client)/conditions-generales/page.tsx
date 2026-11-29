"use client";

import { Building2, FileText, UserRound, ShoppingBag, CreditCard, Truck, PenLine, MessageSquareWarning, Scale, Copyright, RefreshCw } from "lucide-react";
import LegalPage, { type LegalSection } from "@/components/LegalPage";
import { ADDRESS, CONTACT_EMAIL, PHONE_DISPLAY } from "@/components/brand";

const SECTIONS: LegalSection[] = [
  {
    id: "editeur",
    icon: Building2,
    title: "Éditeur du site",
    body: (
      <>
        <p>
          Le site Bénin Cadeau est édité et exploité par <strong>SICMA &amp; Associés</strong>.
        </p>
        <ul>
          <li>Adresse : {ADDRESS}</li>
          <li>E-mail : {CONTACT_EMAIL}</li>
          <li>Téléphone : {PHONE_DISPLAY}</li>
        </ul>
      </>
    ),
  },
  {
    id: "objet",
    icon: FileText,
    title: "Objet",
    body: (
      <p>
        Les présentes conditions générales d&apos;utilisation et de vente (CGU/CGV) encadrent l&apos;accès au site et
        l&apos;achat des cadeaux proposés. Passer une commande implique leur acceptation.
      </p>
    ),
  },
  {
    id: "compte",
    icon: UserRound,
    title: "Compte client",
    body: (
      <ul>
        <li>La création d&apos;un compte est facultative : vous pouvez aussi commander sans compte.</li>
        <li>Vous vous engagez à fournir des informations exactes et à garder votre mot de passe confidentiel.</li>
        <li>Vous pouvez demander la suppression de votre compte à tout moment par e-mail.</li>
      </ul>
    ),
  },
  {
    id: "commandes",
    icon: ShoppingBag,
    title: "Commandes et prix",
    body: (
      <ul>
        <li>Les prix sont indiqués en francs CFA (FCFA). Les frais de livraison dépendent de la zone et sont affichés avant validation.</li>
        <li>La commande est confirmée après paiement validé ; un numéro de commande vous est communiqué pour le suivi.</li>
        <li>Les produits sont proposés dans la limite des stocks disponibles.</li>
      </ul>
    ),
  },
  {
    id: "paiement",
    icon: CreditCard,
    title: "Paiement",
    body: (
      <p>
        Le paiement s&apos;effectue en ligne via FedaPay (MTN MoMo, Moov Money ou carte bancaire). Bénin Cadeau n&apos;a jamais
        accès à vos données bancaires ou à vos codes Mobile Money.
      </p>
    ),
  },
  {
    id: "livraison",
    icon: Truck,
    title: "Livraison",
    body: (
      <ul>
        <li>Délais indicatifs : 24h à Cotonou, 48h dans le reste du Bénin, à compter de la confirmation du paiement.</li>
        <li>Le délai propre à chaque produit est précisé sur sa fiche.</li>
        <li>Vous pouvez suivre votre commande à tout moment avec votre numéro de commande.</li>
        <li>Une adresse et un numéro de téléphone exacts sont indispensables pour livrer dans les délais.</li>
      </ul>
    ),
  },
  {
    id: "personnalisation",
    icon: PenLine,
    title: "Produits personnalisés",
    body: (
      <p>
        Le texte de personnalisation (prénom, date, message) est réalisé tel que vous l&apos;avez saisi. Merci de bien le
        relire avant de valider : un produit personnalisé étant unique, il ne peut pas être revendu.
      </p>
    ),
  },
  {
    id: "reclamations",
    icon: MessageSquareWarning,
    title: "Réclamations",
    body: (
      <p>
        Pour toute question ou réclamation (produit abîmé, erreur de commande, retard), contactez-nous par WhatsApp, téléphone
        ou e-mail en indiquant votre numéro de commande. Nous cherchons toujours une solution rapide avec vous.
      </p>
    ),
  },
  {
    id: "propriete",
    icon: Copyright,
    title: "Propriété intellectuelle",
    body: (
      <p>
        Les contenus du site (textes, logo, photos, mise en page) sont protégés. Toute reproduction sans autorisation est
        interdite. Les illustrations proviennent de Storyset.
      </p>
    ),
  },
  {
    id: "droit",
    icon: Scale,
    title: "Droit applicable",
    body: (
      <p>
        Les présentes conditions sont soumises au droit béninois. En cas de litige, une solution amiable sera recherchée en
        priorité avant toute action devant les juridictions compétentes de Cotonou.
      </p>
    ),
  },
  {
    id: "evolution",
    icon: RefreshCw,
    title: "Évolution des conditions",
    body: (
      <p>
        Ces conditions peuvent être mises à jour. Les conditions applicables sont celles en vigueur au moment de votre
        commande.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      art="gdpr"
      crumb="Conditions générales"
      title="Conditions générales"
      description="Les règles simples qui encadrent l'utilisation du site et vos commandes."
      updatedAt="29 novembre 2026"
      intro={
        <p>
          Ces conditions générales d&apos;utilisation et de vente expliquent comment fonctionnent les commandes, le paiement et
          la livraison sur Bénin Cadeau.
        </p>
      }
      sections={SECTIONS}
    />
  );
}
