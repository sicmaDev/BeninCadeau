"use client";

import { Building2, Database, Target, Share2, Clock, ShieldCheck, UserCheck, Cookie, Lock } from "lucide-react";
import LegalPage, { type LegalSection } from "@/components/LegalPage";
import { ADDRESS, CONTACT_EMAIL, PHONE_DISPLAY } from "@/components/brand";
import { openCookieSettings } from "@/components/CookieConsent";

const SECTIONS: LegalSection[] = [
  {
    id: "responsable",
    icon: Building2,
    title: "Responsable du traitement",
    body: (
      <>
        <p>
          Le site Bénin Cadeau est édité par <strong>SICMA &amp; Associés</strong>, responsable du traitement des données
          personnelles collectées sur la plateforme.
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
    id: "donnees",
    icon: Database,
    title: "Données que nous collectons",
    body: (
      <>
        <p>Nous ne collectons que les données utiles à votre commande et à la relation avec vous :</p>
        <ul>
          <li><strong>Compte client</strong> : nom, adresse e-mail, téléphone, adresse, mot de passe (enregistré sous forme chiffrée).</li>
          <li><strong>Commande</strong> : produits choisis, messages de personnalisation, adresse et zone de livraison, coordonnées de la personne qui commande.</li>
          <li><strong>Paiement</strong> : il est traité par notre prestataire FedaPay. Nous ne voyons ni ne conservons vos numéros de carte ou codes Mobile Money ; nous gardons seulement la référence de la transaction et son statut.</li>
          <li><strong>Contact</strong> : nom, e-mail et contenu des messages envoyés via le formulaire.</li>
          <li><strong>Navigation</strong> : cookie de session et données enregistrées dans votre navigateur (panier, code promo, préférences), décrits plus bas.</li>
        </ul>
      </>
    ),
  },
  {
    id: "finalites",
    icon: Target,
    title: "Pourquoi nous les utilisons",
    body: (
      <ul>
        <li>Traiter, préparer, livrer et suivre vos commandes.</li>
        <li>Gérer votre compte client et l&apos;historique de vos commandes.</li>
        <li>Vous envoyer les e-mails liés à vos commandes (confirmation, paiement, livraison).</li>
        <li>Répondre à vos demandes de contact et de devis.</li>
        <li>Assurer la sécurité du site et prévenir la fraude.</li>
        <li>Respecter nos obligations légales et comptables.</li>
      </ul>
    ),
  },
  {
    id: "destinataires",
    icon: Share2,
    title: "Qui peut y accéder",
    body: (
      <>
        <p>Vos données ne sont jamais vendues. Elles sont accessibles uniquement :</p>
        <ul>
          <li>à l&apos;équipe Bénin Cadeau chargée des commandes et du service client ;</li>
          <li>à FedaPay, pour le traitement du paiement ;</li>
          <li>aux livreurs, pour les seules informations nécessaires à la livraison (nom, téléphone, adresse) ;</li>
          <li>à nos prestataires techniques (hébergement, envoi d&apos;e-mails), dans la limite de leur mission ;</li>
          <li>aux autorités, lorsque la loi l&apos;exige.</li>
        </ul>
      </>
    ),
  },
  {
    id: "conservation",
    icon: Clock,
    title: "Durée de conservation",
    body: (
      <ul>
        <li>Données de compte : tant que le compte est actif, puis supprimées à votre demande.</li>
        <li>Données de commande et de facturation : pendant la durée imposée par les obligations légales et comptables.</li>
        <li>Messages de contact : le temps nécessaire pour traiter votre demande.</li>
        <li>Cookie de session : 7 jours au maximum.</li>
      </ul>
    ),
  },
  {
    id: "droits",
    icon: UserCheck,
    title: "Vos droits",
    body: (
      <>
        <p>
          Conformément à la loi n° 2017-20 du 20 avril 2018 portant Code du numérique en République du Bénin, vous disposez
          d&apos;un droit d&apos;accès, de rectification, d&apos;effacement et d&apos;opposition sur vos données.
        </p>
        <p>
          Pour l&apos;exercer, écrivez-nous à <strong>{CONTACT_EMAIL}</strong>. Vous pouvez aussi saisir l&apos;Autorité de
          Protection des Données à caractère Personnel (APDP) si vous estimez que vos droits ne sont pas respectés.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    icon: Cookie,
    title: "Cookies et stockage local",
    body: (
      <>
        <p>Nous utilisons uniquement ce qui est nécessaire au fonctionnement du site :</p>
        <ul>
          <li><strong>Cookie de session</strong> : vous garder connecté à votre compte (7 jours).</li>
          <li><strong>Stockage du navigateur</strong> : votre panier, votre code promo et vos choix (cookies, installation de l&apos;application).</li>
        </ul>
        <p>Nous n&apos;utilisons aucun cookie publicitaire. Si des outils de mesure d&apos;audience sont ajoutés, ils ne seront activés qu&apos;avec votre accord.</p>
        <button onClick={openCookieSettings} className="font-semibold text-primary underline underline-offset-4 hover:text-sun-deep">
          Modifier mes choix de cookies
        </button>
      </>
    ),
  },
  {
    id: "securite",
    icon: Lock,
    title: "Sécurité",
    body: (
      <p>
        Les mots de passe sont chiffrés, les échanges avec le site passent par une connexion sécurisée et les paiements sont
        réalisés sur l&apos;interface sécurisée de FedaPay.
      </p>
    ),
  },
  {
    id: "modifications",
    icon: ShieldCheck,
    title: "Modification de cette politique",
    body: (
      <p>
        Cette politique peut évoluer, par exemple si de nouveaux services sont ajoutés. La date de dernière mise à jour est
        indiquée en haut de cette page.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      art="privacy-policy"
      crumb="Politique de confidentialité"
      title="Politique de confidentialité"
      description="Quelles données nous collectons, pourquoi, et comment vous gardez la main dessus."
      updatedAt="29 novembre 2026"
      intro={
        <p>
          Chez Bénin Cadeau, vos données servent à une seule chose : faire arriver le bon cadeau à la bonne personne. Cette
          page explique simplement ce que nous collectons et comment nous le protégeons.
        </p>
      }
      sections={SECTIONS}
    />
  );
}
