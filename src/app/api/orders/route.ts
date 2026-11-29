import { NextResponse } from 'next/server';
import { fedapayConfig, fedapayDescription, fedapayPhone, siteOrigin } from '@/utils/fedapay';
import { cleanString, getClientIp, isValidEmail, rateLimit, tooManyRequests } from '@/utils/security';
import { Prisma } from '@prisma/client';
import { prisma } from '../../../utils/db';
import { getCurrentUser } from '../../../utils/auth';
import { OrderStatus } from '@prisma/client';
import { sendOrderConfirmationEmail, sendAdminNewOrderEmail } from '../../../utils/emails';
import { randomInt } from 'crypto';
import { toStringList, UPLOAD_PATH } from '@/utils/catalogue';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                name: true,
                slug: true,
                images: true,
              },
            },
          },
        },
        shippingZone: {
          select: {
            name: true,
          },
        },
      },
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error('Fetch user orders error:', error);
    return NextResponse.json(
      { error: 'Une erreur interne est survenue' },
      { status: 500 }
    );
  }
}

// Erreur dont le message peut être montré tel quel au client
class OrderError extends Error {}

// Bornes de saisie
const MAX_ITEMS = 50;
const MAX_QUANTITY = 100;

export async function POST(req: Request) {
  try {
    // Chaque commande réserve du stock : on limite le volume par IP
    const limit = rateLimit(`orders:ip:${getClientIp(req)}`, 10, 15 * 60 * 1000);
    if (!limit.ok) return tooManyRequests(limit.retryAfter);

    const body = await req.json();
    const clientName = cleanString(body?.clientName, 100);
    const clientEmail = cleanString(body?.clientEmail, 254).toLowerCase();
    const clientPhone = cleanString(body?.clientPhone, 30);
    const shippingAddress = cleanString(body?.shippingAddress, 500);
    const shippingZoneId = Number(body?.shippingZoneId);
    const promoCode = cleanString(body?.promoCode, 50);
    const items: unknown = body?.items;

    // Validation de base
    if (!clientName || !clientEmail || !clientPhone || !shippingAddress || !shippingZoneId || !Array.isArray(items) || !items.length) {
      return NextResponse.json(
        { error: 'Tous les champs obligatoires doivent être renseignés.' },
        { status: 400 }
      );
    }

    if (!isValidEmail(clientEmail)) {
      return NextResponse.json(
        { error: 'L\'adresse e-mail est invalide.' },
        { status: 400 }
      );
    }

    if (!Number.isInteger(shippingZoneId) || shippingZoneId <= 0) {
      return NextResponse.json(
        { error: 'La zone de livraison sélectionnée est invalide.' },
        { status: 400 }
      );
    }

    // Lignes du panier : identifiants et quantités entiers positifs (jamais de prix venant du client)
    if (items.length > MAX_ITEMS) {
      return NextResponse.json(
        { error: 'Votre panier contient trop d\'articles.' },
        { status: 400 }
      );
    }
    const cartItems: {
      productId: number;
      quantity: number;
      customizationMessage: string | null;
      color: string | null;
      packagingId: number | null;
      customerPhoto: string | null;
    }[] = [];
    for (const raw of items as Array<Record<string, unknown>>) {
      const productId = Number(raw?.productId);
      const quantity = Number(raw?.quantity);
      if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
        return NextResponse.json(
          { error: 'Le contenu du panier est invalide.' },
          { status: 400 }
        );
      }
      const packagingId = raw?.packagingId == null ? null : Number(raw.packagingId);
      const customerPhoto = cleanString(raw?.customerPhoto, 200) || null;
      if ((packagingId !== null && (!Number.isInteger(packagingId) || packagingId <= 0)) || (customerPhoto && !UPLOAD_PATH.test(customerPhoto))) {
        return NextResponse.json(
          { error: 'Le contenu du panier est invalide.' },
          { status: 400 }
        );
      }
      cartItems.push({
        productId,
        quantity,
        customizationMessage: cleanString(raw?.customizationMessage, 500) || null,
        color: cleanString(raw?.color, 30) || null,
        packagingId,
        customerPhoto,
      });
    }

    // Récupérer l'utilisateur éventuellement connecté
    const user = await getCurrentUser();

    // Récupérer la zone de livraison et ses frais
    const zone = await prisma.shippingZone.findUnique({
      where: { id: shippingZoneId },
    });
    if (!zone) {
      return NextResponse.json(
        { error: 'La zone de livraison sélectionnée est invalide.' },
        { status: 400 }
      );
    }

    // Récupérer et vérifier les produits en DB pour éviter les falsifications de prix côté client
    const productIds = [...new Set(cartItems.map((item) => item.productId))];
    const dbProducts = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        active: true,
      },
    });

    if (dbProducts.length !== productIds.length) {
      return NextResponse.json(
        { error: 'Certains produits de votre panier ne sont plus disponibles.' },
        { status: 400 }
      );
    }

    // Emballages choisis : prix relus en base, jamais ceux envoyés par le navigateur
    const packagingIds = [...new Set(cartItems.map((i) => i.packagingId).filter((id): id is number => id !== null))];
    const packagings = packagingIds.length
      ? await prisma.packagingOption.findMany({ where: { id: { in: packagingIds }, active: true } })
      : [];
    if (packagings.length !== packagingIds.length) {
      return NextResponse.json(
        { error: 'Un emballage choisi n\'est plus proposé. Merci de le modifier dans votre panier.' },
        { status: 400 }
      );
    }

    // Options cohérentes avec le produit : couleur proposée, photo seulement si le produit l'accepte
    for (const item of cartItems) {
      const product = dbProducts.find((p) => p.id === item.productId)!;
      if (item.color && !toStringList(product.colors, 12).includes(item.color)) {
        return NextResponse.json({ error: `La couleur choisie n'est pas disponible pour : ${product.name}.` }, { status: 400 });
      }
      if (item.customerPhoto && !(product.isCustomizable && product.allowPhoto)) item.customerPhoto = null;
      if (!product.isCustomizable) item.customizationMessage = null;
    }

    // Calculer le sous-total avec les prix réels de la DB
    let subtotal = 0;
    // Quantité totale demandée par produit (un même produit peut figurer sur plusieurs lignes)
    const requestedByProduct = new Map<number, number>();
    for (const item of cartItems) {
      requestedByProduct.set(item.productId, (requestedByProduct.get(item.productId) || 0) + item.quantity);
    }
    for (const [productId, quantity] of requestedByProduct) {
      const product = dbProducts.find((p) => p.id === productId)!;
      // Vérification du stock disponible
      if (product.stock < quantity) {
        return NextResponse.json(
          { error: `Stock insuffisant pour le produit : ${product.name} (${product.stock} restants).` },
          { status: 400 }
        );
      }
    }

    const validatedItems = cartItems.map((item) => {
      const product = dbProducts.find((p) => p.id === item.productId)!;
      const packaging = packagings.find((p) => p.id === item.packagingId) || null;
      const packagingPrice = packaging?.price || 0;
      subtotal += (product.price + packagingPrice) * item.quantity;
      return {
        productId: item.productId,
        quantity: item.quantity,
        price: product.price, // Prix fixe au moment de la commande
        customizationMessage: item.customizationMessage,
        color: item.color,
        packagingName: packaging?.name || null,
        packagingPrice,
        customerPhoto: item.customerPhoto,
      };
    });

    // Appliquer le code promo s'il est présent
    let discountAmount = 0;
    let appliedPromoId = null;

    if (promoCode) {
      const dbPromo = await prisma.promoCode.findUnique({
        where: { code: promoCode.toUpperCase() },
      });

      if (dbPromo && dbPromo.active && new Date(dbPromo.expiresAt) > new Date()) {
        appliedPromoId = dbPromo.id;
        if (dbPromo.discountType === 'PERCENTAGE') {
          const percent = Math.min(100, Math.max(0, dbPromo.discountValue));
          discountAmount = Math.round((subtotal * percent) / 100);
        } else {
          discountAmount = Math.max(0, dbPromo.discountValue);
        }
        // La remise ne porte que sur les articles, jamais sur la livraison
        discountAmount = Math.min(discountAmount, subtotal);
      }
    }

    const totalAmount = Math.max(0, subtotal + zone.deliveryFee - discountAmount);

    // Transaction Prisma : Créer la commande, ses lignes et décrémenter les stocks
    const createdOrder = await prisma.$transaction(async (tx) => {
      // Mettre à jour le profil de l'utilisateur s'il y a de nouvelles informations
      if (user) {
        const profileUpdate: Prisma.UserUpdateInput = {};
        if (!user.phone && clientPhone) {
          profileUpdate.phone = clientPhone;
        }
        if (!user.address && shippingAddress) {
          profileUpdate.address = shippingAddress;
        }
        if (Object.keys(profileUpdate).length > 0) {
          await tx.user.update({
            where: { id: user.id },
            data: profileUpdate,
          });
        }
      }

      // 1. Créer la commande avec un orderNumber temporaire
      const order = await tx.order.create({
        data: {
          orderNumber: `BC-TEMP-${Date.now()}`, // temporaire, sera mis à jour juste après
          userId: user?.id || null,
          status: OrderStatus.EN_ATTENTE,
          totalAmount,
          shippingFee: zone.deliveryFee,
          shippingZoneId: zone.id,
          clientName,
          clientEmail,
          clientPhone,
          shippingAddress,
          promoCodeId: appliedPromoId,
          orderItems: {
            create: validatedItems.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
              customizationMessage: item.customizationMessage,
              color: item.color,
              packagingName: item.packagingName,
              packagingPrice: item.packagingPrice,
              customerPhoto: item.customerPhoto,
            })),
          },
        },
      });

      // 2. Numéro définitif : l'ID réel + 3 chiffres aléatoires, pour qu'on ne puisse pas
      //    deviner les commandes des autres en incrémentant le numéro
      const orderNumber = `BC-OR${order.id}${randomInt(100, 1000)}`;
      const updatedOrder = await tx.order.update({
        where: { id: order.id },
        data: { orderNumber },
      });

      // 3. Mettre à jour les stocks (décrément conditionnel : pas de stock négatif
      //    si deux commandes arrivent en même temps)
      for (const [productId, quantity] of requestedByProduct) {
        const updated = await tx.product.updateMany({
          where: { id: productId, stock: { gte: quantity } },
          data: {
            stock: {
              decrement: quantity,
            },
          },
        });
        if (updated.count === 0) {
          const product = dbProducts.find((p) => p.id === productId)!;
          throw new OrderError(`Stock insuffisant pour le produit : ${product.name}.`);
        }
      }

      return updatedOrder;
    });

    // Envoyer l'email de confirmation de commande en tâche de fond (sans bloquer la réponse)
    const emailItems = validatedItems.map(item => {
      const p = dbProducts.find(prod => prod.id === item.productId)!;
      return {
        name: p.name,
        quantity: item.quantity,
        price: item.price + item.packagingPrice,
        customizationMessage: [
          item.color ? `Couleur : ${item.color}` : '',
          item.packagingName ? `Emballage : ${item.packagingName}` : '',
          item.customizationMessage || '',
        ].filter(Boolean).join(' · ') || null
      };
    });

    sendOrderConfirmationEmail({
      clientName,
      clientEmail,
      clientPhone,
      shippingAddress,
      orderNumber: createdOrder.orderNumber,
      shippingFee: zone.deliveryFee,
      totalAmount: createdOrder.totalAmount
    }, emailItems).catch(err => console.error('Failed to send confirmation email:', err));

    sendAdminNewOrderEmail({
      clientName,
      clientEmail,
      clientPhone,
      shippingAddress,
      orderNumber: createdOrder.orderNumber,
      shippingFee: zone.deliveryFee,
      totalAmount: createdOrder.totalAmount
    }, emailItems).catch(err => console.error('Failed to send admin notification email:', err));

    // Créer une notification dynamique pour l'admin
    prisma.notification.create({
      data: {
        title: "Nouvelle commande",
        message: `Une nouvelle commande ${createdOrder.orderNumber} d'un montant de ${createdOrder.totalAmount.toLocaleString('fr-FR')} FCFA a été passée par ${clientName}.`
      }
    }).catch(err => console.error('Failed to create admin notification:', err));

    // Intégration FedaPay
    let checkoutUrl = `/confirmation/${createdOrder.orderNumber}`;
    let transactionId = null;

    const fedapay = fedapayConfig();

    if (fedapay) {
      try {
        const fedapaySecret = fedapay.secret;
        const FEDAPAY_API_URL = fedapay.apiUrl;

        const nameParts = clientName.trim().split(/\s+/);
        const firstname = nameParts[0] || 'Client';
        const lastname = nameParts.slice(1).join(' ') || 'Bénin Cadeau';
        const phoneNumber = fedapayPhone(clientPhone);

        // 1. Créer la transaction FedaPay
        const createTxRes = await fetch(`${FEDAPAY_API_URL}/transactions`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${fedapaySecret}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            description: fedapayDescription(createdOrder.orderNumber),
            amount: createdOrder.totalAmount,
            currency: {
              iso: 'XOF',
            },
            callback_url: `${siteOrigin(req)}/confirmation/${createdOrder.orderNumber}`,
            customer: {
              firstname,
              lastname,
              email: clientEmail,
              ...(phoneNumber ? { phone_number: phoneNumber } : {}),
            },
          }),
        });

        if (!createTxRes.ok) {
          // Visible dans les logs serveur : sans ça, la commande part sans lien de paiement en silence.
          console.error('FedaPay a refusé la transaction :', await createTxRes.text().catch(() => ''));
        }
        if (createTxRes.ok) {
          const txData = await createTxRes.json();
          const transactionObj = txData['v1/transaction'] || txData.transaction;
          const fedaTxId = transactionObj?.id;

          if (fedaTxId) {
            transactionId = fedaTxId.toString();

            // 2. Générer le token de paiement FedaPay
            const tokenRes = await fetch(`${FEDAPAY_API_URL}/transactions/${fedaTxId}/token`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${fedapaySecret}`,
                'Content-Type': 'application/json',
              },
            });

            if (tokenRes.ok) {
              const tokenData = await tokenRes.json();
              checkoutUrl = tokenData.url;

              // 3. Enregistrer l'ID de transaction FedaPay dans la commande
              await prisma.order.update({
                where: { id: createdOrder.id },
                data: { transactionId },
              });
            }
          }
        }
      } catch (err) {
        console.error('FedaPay integration error:', err);
      }
    }

    return NextResponse.json({
      success: true,
      orderNumber: createdOrder.orderNumber,
      totalAmount: createdOrder.totalAmount,
      checkoutUrl,
    });
  } catch (error) {
    console.error('Order creation error:', error);
    // Ne jamais renvoyer le détail d'une erreur technique (Prisma, réseau…) au client
    if (error instanceof OrderError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json(
      { error: 'Une erreur interne est survenue lors de la création de la commande.' },
      { status: 500 }
    );
  }
}
