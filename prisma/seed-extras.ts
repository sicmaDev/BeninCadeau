// Données de démonstration des nouvelles fonctionnalités (emballages, options produit,
// avis, FAQ, articles de blog). Le script ne supprime rien et peut être relancé :
// il complète seulement ce qui manque.
// Lancement : npx tsx prisma/seed-extras.ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const PACKAGING = [
  { name: "Emballage standard", description: "Papier cadeau et ruban aux couleurs de Bénin Cadeau.", price: 0, displayOrder: 1 },
  { name: "Emballage premium", description: "Papier kraft, ruban satin et carte écrite à la main.", price: 1500, displayOrder: 2 },
  { name: "Coffret personnalisé", description: "Boîte rigide avec le prénom du destinataire sur le couvercle.", price: 4000, displayOrder: 3 },
];

// Options par produit (slug → occasions, destinataires, couleurs, photo acceptée)
const PRODUCT_OPTIONS: Record<string, { occasions: string[]; recipients: string[]; colors?: string[]; allowPhoto?: boolean }> = {
  "mug-personnalise-benin": { occasions: ["anniversaire", "saint-valentin", "remerciement"], recipients: ["femme", "homme", "couple", "collegue"], colors: ["Blanc", "Noir", "Rouge"], allowPhoto: true },
  "cadre-photo-lumineux": { occasions: ["anniversaire", "mariage", "naissance", "fete-des-meres"], recipients: ["femme", "couple", "senior"], colors: ["Naturel", "Noir", "Blanc"], allowPhoto: true },
  "pack-anniversaire-royal": { occasions: ["anniversaire", "remerciement"], recipients: ["femme", "homme", "ado", "enfant"] },
  "boite-roses-eternelles": { occasions: ["saint-valentin", "fete-des-meres", "anniversaire"], recipients: ["femme"], colors: ["Rouge", "Rose", "Blanc"] },
  "panier-ravitaillement-essentiel": { occasions: ["noel", "remerciement", "entreprise"], recipients: ["senior", "couple", "collegue"] },
  "gourde-isotherme-gravee": { occasions: ["anniversaire", "entreprise", "remerciement"], recipients: ["homme", "ado", "collegue"], colors: ["Noir", "Bleu", "Rose", "Vert"] },
  "peluche-ours-douceur-geante": { occasions: ["saint-valentin", "naissance", "anniversaire"], recipients: ["femme", "enfant", "bebe"], colors: ["Marron", "Blanc"] },
  "coffret-parfum-prestige": { occasions: ["anniversaire", "fete-des-meres", "fete-des-peres", "noel"], recipients: ["femme", "homme"] },
  "bracelet-argent-grave": { occasions: ["saint-valentin", "anniversaire", "mariage"], recipients: ["femme", "homme", "couple"], colors: ["Marron", "Noir"] },
  "bouteille-vin-rouge-grand-cru": { occasions: ["noel", "fete-des-peres", "entreprise", "remerciement"], recipients: ["homme", "couple", "collegue"] },
  "ceinture-cuir-veritable-gravee": { occasions: ["fete-des-peres", "anniversaire"], recipients: ["homme"], colors: ["Marron", "Noir"] },
};

const FAQ = [
  ["Commande", "Comment passer une commande ?", "Choisissez votre cadeau, ajoutez-le au panier puis cliquez sur « Passer la commande ». Renseignez l'adresse de livraison et payez par Mobile Money ou carte bancaire."],
  ["Commande", "Puis-je commander sans créer de compte ?", "Oui. Un compte vous permet simplement de retrouver vos commandes, vos adresses et vos favoris plus facilement."],
  ["Commande", "Puis-je ajouter un message ou une photo ?", "Sur les produits personnalisables, un champ vous permet d'écrire votre message. Certains produits acceptent aussi une photo, imprimée sur le cadeau."],
  ["Livraison", "Quels sont les délais de livraison ?", "24 h à Cotonou et dans ses environs, 48 h dans le reste du Bénin. Le délai exact est indiqué sur chaque fiche produit."],
  ["Livraison", "Combien coûte la livraison ?", "Les frais dépendent de la zone choisie à l'étape de commande. Ils s'affichent avant le paiement."],
  ["Livraison", "Comment suivre ma commande ?", "Avec le numéro reçu par e-mail, sur la page « Suivi de commande », sans avoir besoin de compte."],
  ["Paiement", "Quels moyens de paiement acceptez-vous ?", "MTN Mobile Money, Moov Money et les cartes Visa et Mastercard, via notre partenaire sécurisé FedaPay."],
  ["Paiement", "Puis-je obtenir une facture ?", "Oui. Une fois le paiement confirmé, la facture PDF est téléchargeable depuis la page de confirmation et depuis « Mes commandes »."],
  ["Entreprises", "Faites-vous des cadeaux pour les entreprises ?", "Oui : coffrets aux couleurs de votre entreprise, commandes en quantité et livraison à chaque destinataire. Faites une demande de devis sur la page Entreprises."],
];

const POSTS = [
  {
    title: "10 idées de cadeaux d'anniversaire qui font vraiment plaisir",
    slug: "idees-cadeaux-anniversaire",
    excerpt: "Pour un proche, un collègue ou un parent : nos idées testées et approuvées, de la petite attention au cadeau qui marque.",
    coverImage: "/images/products/pack-anniversaire-royal.webp",
    content: `Un bon cadeau d'anniversaire dit « j'ai pensé à toi ». Voici nos idées préférées, classées par budget.

## Moins de 10 000 FCFA

Un mug personnalisé avec un prénom ou une phrase complice, une gourde gravée pour le sportif, une carte écrite à la main accompagnée de chocolats.

## Entre 10 000 et 25 000 FCFA

Un cadre photo en bois avec votre plus beau souvenir commun, un bracelet en cuir gravé de deux initiales, une box gourmande.

## Pour marquer le coup

Un coffret de parfums, un panier garni livré à domicile, ou un coffret personnalisé avec le prénom sur le couvercle.

## Notre conseil

Ajoutez toujours un message : c'est souvent ce dont on se souvient le plus longtemps.`,
  },
  {
    title: "Saint-Valentin : comment surprendre sans se tromper",
    slug: "saint-valentin-surprendre",
    excerpt: "Roses éternelles, bijou gravé ou dîner livré : nos conseils pour une Saint-Valentin réussie à Cotonou.",
    coverImage: "/images/products/boite-roses-eternelles.webp",
    content: `La Saint-Valentin approche et vous cherchez l'idée parfaite ? Quelques repères pour viser juste.

## Miser sur la personnalisation

Un prénom gravé, une date importante ou une photo transforment un objet simple en souvenir unique.

## Penser à la livraison

Faire livrer le cadeau au bureau ou à la maison ajoute un effet de surprise. Commandez au moins 48 h à l'avance : les dernières heures sont très demandées.

## Soigner l'emballage

L'emballage premium avec carte écrite à la main fait toute la différence le jour J.`,
  },
  {
    title: "Cadeaux d'entreprise : réussir vos fêtes de fin d'année",
    slug: "cadeaux-entreprise-fin-annee",
    excerpt: "Clients, partenaires, équipes : comment choisir, personnaliser et livrer vos cadeaux de fin d'année sans stress.",
    coverImage: "/images/products/panier-ravitaillement-essentiel.webp",
    content: `Les cadeaux de fin d'année renforcent les liens avec vos équipes et vos clients. Voici comment bien les préparer.

## Définir le budget par personne

Un budget clair permet de choisir entre paniers garnis, coffrets gourmands ou objets personnalisés au logo de l'entreprise.

## Personnaliser

Une carte au nom de chaque destinataire et un emballage aux couleurs de votre entreprise donnent une vraie valeur au cadeau.

## Anticiper la logistique

Nous livrons chaque destinataire à son adresse. Pour les grandes quantités, demandez votre devis au moins trois semaines avant la date souhaitée.`,
  },
];

const REVIEWS = [
  { slug: "mug-personnalise-benin", rating: 5, comment: "Le mug est magnifique, l'impression est nette et ma sœur a adoré. Livré le lendemain à Akpakpa." },
  { slug: "mug-personnalise-benin", rating: 4, comment: "Très joli rendu, emballage soigné. J'aurais aimé un peu plus de choix de polices." },
  { slug: "boite-roses-eternelles", rating: 5, comment: "Les roses sont superbes et tiennent toujours après trois semaines. Ma femme était émue." },
  { slug: "cadre-photo-lumineux", rating: 5, comment: "Cadeau parfait pour l'anniversaire de mariage de mes parents. La gravure est très fine." },
  { slug: "panier-ravitaillement-essentiel", rating: 4, comment: "Panier bien garni et produits frais. Livraison à l'heure chez ma grand-mère à Porto-Novo." },
  { slug: "bracelet-argent-grave", rating: 5, comment: "Les initiales sont parfaitement gravées, le cuir est de qualité. Je recommande !" },
];

async function main() {
  if ((await prisma.packagingOption.count()) === 0) {
    await prisma.packagingOption.createMany({ data: PACKAGING });
  }

  for (const [slug, o] of Object.entries(PRODUCT_OPTIONS)) {
    const product = await prisma.product.findUnique({ where: { slug } });
    if (!product || product.occasions) continue; // déjà renseigné dans l'admin
    await prisma.product.update({
      where: { slug },
      data: {
        occasions: o.occasions,
        recipients: o.recipients,
        colors: o.colors ?? [],
        allowPhoto: Boolean(o.allowPhoto && product.isCustomizable),
      },
    });
  }

  if ((await prisma.faq.count()) === 0) {
    await prisma.faq.createMany({
      data: FAQ.map(([category, question, answer], i) => ({ category, question, answer, displayOrder: i })),
    });
  }

  for (const post of POSTS) {
    const exists = await prisma.blogPost.findUnique({ where: { slug: post.slug } });
    if (!exists) await prisma.blogPost.create({ data: { ...post, published: true, publishedAt: new Date() } });
  }

  // Avis approuvés, attribués aux clients de démonstration (un avis par client et par produit)
  if ((await prisma.review.count()) === 0) {
    const customers = await prisma.user.findMany({ where: { role: "CUSTOMER" }, orderBy: { id: "asc" }, take: REVIEWS.length });
    for (const [i, r] of REVIEWS.entries()) {
      const product = await prisma.product.findUnique({ where: { slug: r.slug } });
      const user = customers[i % customers.length];
      if (!product || !user) continue;
      await prisma.review.create({
        data: { productId: product.id, userId: user.id, rating: r.rating, comment: r.comment, status: "APPROUVE" },
      });
    }
  }

  console.log("Données de démonstration ajoutées.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
