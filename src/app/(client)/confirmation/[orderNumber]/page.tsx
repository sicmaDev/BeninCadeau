import React from "react";
import type { Metadata } from "next";

// Page personnelle : jamais indexée
export const metadata: Metadata = { title: "Confirmation de commande | Bénin Cadeau", robots: { index: false, follow: false } };
import { invoicePath, onOrderPaid } from "@/utils/invoice";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Package, Phone, ArrowRight, Clock, XCircle, AlertTriangle, MessageCircle, Search, Home, FileText } from "lucide-react";
import { whatsappLink } from "@/components/brand";
import { Container, PageHeader } from "@/components/site";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Separator } from "@/app/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/app/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { prisma } from "@/utils/db";
import { sendPaymentConfirmationEmail } from "@/utils/emails";
import { maskEmail } from "@/utils/security";
import { FEDAPAY_PAID_STATUSES, fedapayConfig, fetchFedapayTransaction, transactionMatchesOrder } from "@/utils/fedapay";
import { OrderStatus } from "@prisma/client";
import RepayButton from "@/components/RepayButton";
import CopyOrderNumberButton from "@/components/CopyOrderNumberButton";

interface PageProps {
  params: Promise<{
    orderNumber: string;
  }>;
  searchParams: Promise<{
    id?: string;
    status?: string;
    close?: string;
  }>;
}

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({ params, searchParams }: PageProps) {
  const resolvedParams = await params;
  const { orderNumber } = resolvedParams;

  const searchParamsResolved = await searchParams;
  const transactionId = searchParamsResolved.id;
  const queryStatus = searchParamsResolved.status;

  // Récupérer la commande en DB
  let order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      orderItems: {
        include: {
          product: {
            select: {
              name: true,
              images: true,
            },
          },
        },
      },
      shippingZone: true,
    },
  });

  if (!order) {
    notFound();
  }

  // Vérifier le statut actuel de la commande
  let isPaid = order.status === OrderStatus.PAYEE || 
               order.status === OrderStatus.EN_PREPARATION || 
               order.status === OrderStatus.EXPEDIEE || 
               order.status === OrderStatus.LIVREE;

  let paymentState: "APPROVED" | "PENDING" | "FAILED" = isPaid ? "APPROVED" : "PENDING";

  // Si non payé et qu'on dispose d'un ID de transaction ou de la clé secrète FedaPay.
  // Le paramètre "?id=" de l'URL n'est qu'un indice : le statut et le montant sont
  // toujours relus chez FedaPay, et la transaction doit appartenir à cette commande.
  const targetTxId = transactionId || order.transactionId;

  if (!isPaid && targetTxId && fedapayConfig()) {
    try {
      const transaction = await fetchFedapayTransaction(targetTxId);
      const belongsToOrder =
        !!transaction &&
        (transactionMatchesOrder(transaction, order) ||
          (transaction.id === order.transactionId && transaction.amount === order.totalAmount));

      if (transaction && belongsToOrder) {
        const fedaStatus = transaction.status;

        if (FEDAPAY_PAID_STATUSES.includes(fedaStatus)) {
          // Mise à jour conditionnelle : un seul e-mail même si la page est rechargée
          const result = await prisma.order.updateMany({
            where: { id: order.id, status: { in: [OrderStatus.EN_ATTENTE, OrderStatus.ANNULEE] } },
            data: {
              status: OrderStatus.PAYEE,
              transactionId: transaction.id,
            },
          });
          if (result.count > 0) await onOrderPaid(order.id);
          order = await prisma.order.findUniqueOrThrow({
            where: { id: order.id },
            include: {
              orderItems: {
                include: {
                  product: {
                    select: {
                      name: true,
                      images: true,
                    },
                  },
                },
              },
              shippingZone: true,
            },
          });
          isPaid = true;
          paymentState = "APPROVED";

          // Envoyer l'email de confirmation de paiement
          if (result.count > 0) {
            sendPaymentConfirmationEmail(order).catch((err) =>
              console.error("Failed to send payment email in confirmation page:", err)
            );
          }
        } else if (["canceled", "declined", "refused", "failed"].includes(fedaStatus)) {
          paymentState = "FAILED";
          if (order.status === OrderStatus.EN_ATTENTE) {
            order = await prisma.order.update({
              where: { id: order.id },
              data: { status: OrderStatus.ANNULEE },
              include: {
                orderItems: {
                  include: {
                    product: { select: { name: true, images: true } }
                  }
                },
                shippingZone: true,
              }
            });
          }
        } else if (fedaStatus === "pending") {
          paymentState = "PENDING";
        }
      } else if (!transaction) {
        if (queryStatus === "canceled" || queryStatus === "declined") {
          paymentState = "FAILED";
        }
      }
    } catch (err) {
      console.error("Error verifying transaction in confirmation page:", err);
      if (queryStatus === "canceled" || queryStatus === "declined") {
        paymentState = "FAILED";
      }
    }
  } else if (!isPaid) {
    if (queryStatus === "canceled" || queryStatus === "declined") {
      paymentState = "FAILED";
    }
  }

  const name = order.clientName;
  // Page accessible avec le seul numéro de commande : e-mail partiellement masqué
  const email = maskEmail(order.clientEmail);
  const firstName = name.split(" ")[0];

  // Message WhatsApp
  const whatsappHref = whatsappLink(
    `Bonjour Bénin Cadeau, je vous contacte concernant ma commande ${order.orderNumber} d'un montant de ${order.totalAmount} FCFA.`
  );

  const firstImage = (raw: unknown): string => {
    let list: unknown = raw;
    if (typeof raw === "string") {
      try { list = JSON.parse(raw); } catch { list = [raw]; }
    }
    return Array.isArray(list) && typeof list[0] === "string" && list[0] ? list[0] : "/1-19.png";
  };

  const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n) + " FCFA";

  const statusUi = {
    APPROVED: {
      title: "Paiement validé",
      icon: CheckCircle2,
      badgeVariant: "default" as const,
      badgeLabel: "Payée",
      alertVariant: "default" as const,
    },
    PENDING: {
      title: "Paiement en attente",
      icon: Clock,
      badgeVariant: "secondary" as const,
      badgeLabel: "En attente de paiement",
      alertVariant: "default" as const,
    },
    FAILED: {
      title: "Paiement non effectué",
      icon: XCircle,
      badgeVariant: "destructive" as const,
      badgeLabel: "Annulée / Échouée",
      alertVariant: "destructive" as const,
    },
  }[paymentState];
  const StatusIcon = statusUi.icon;

  const itemsSubtotal = order.orderItems.reduce((s, item) => s + item.price * item.quantity, 0);

  return (
    <div>
      <PageHeader
        art="payment-information"
        crumbs={[{ label: "Confirmation" }]}
        title={statusUi.title}
        description={
          <>
            Commande <span className="font-semibold text-foreground">{order.orderNumber}</span> · {fmt(order.totalAmount)}
          </>
        }
      />

      <Container className="py-6 md:py-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="flex flex-col gap-6">
            {/* Statut */}
            <Alert variant={statusUi.alertVariant} className={paymentState === "APPROVED" ? "border-primary/30 bg-secondary/50" : undefined}>
              <StatusIcon />
              <AlertTitle>{statusUi.title}</AlertTitle>
              <AlertDescription>
                {paymentState === "APPROVED" && (
                  <p>
                    Merci {firstName}, votre paiement a été accepté et votre commande est en cours de préparation. Un e-mail de confirmation de paiement a été envoyé à <strong className="text-foreground">{email}</strong>.
                  </p>
                )}
                {paymentState === "PENDING" && (
                  <p>
                    Merci {firstName}, votre commande est bien enregistrée mais le paiement n&apos;est pas encore finalisé. Un e-mail de confirmation de commande a été envoyé à <strong className="text-foreground">{email}</strong>.
                  </p>
                )}
                {paymentState === "FAILED" && (
                  <p>Désolé {firstName}, le paiement de votre commande n&apos;a pas pu aboutir ou a été annulé.</p>
                )}
              </AlertDescription>
            </Alert>

            {paymentState === "PENDING" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                    <AlertTriangle className="size-5 text-primary" />
                    Action requise pour valider votre commande
                  </CardTitle>
                  <CardDescription>
                    Votre règlement via FedaPay n&apos;a pas été complété. Si vous avez fermé la fenêtre de paiement ou si la transaction s&apos;est interrompue, cliquez sur le bouton ci-dessous pour finaliser votre paiement.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <RepayButton orderNumber={order.orderNumber} text="Finaliser mon paiement sur FedaPay" className="w-full sm:w-auto" />
                </CardContent>
              </Card>
            )}

            {paymentState === "FAILED" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                    <XCircle className="size-5 text-destructive" />
                    Paiement interrompu ou décliné
                  </CardTitle>
                  <CardDescription>
                    La transaction FedaPay a échoué ou a été annulée. Aucun débit n&apos;a été effectué sur votre compte. Vous pouvez réessayer de régler votre commande.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <RepayButton orderNumber={order.orderNumber} text="Réessayer le paiement" className="w-full sm:w-auto" />
                </CardContent>
              </Card>
            )}

            {/* Détails de la commande */}
            <Card>
              <CardHeader className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <CardTitle className="text-lg font-semibold">Détails de la commande</CardTitle>
                  <CardDescription>
                    {order.orderItems.length} produit{order.orderItems.length > 1 ? "s" : ""}
                    {order.shippingZone ? ` · Livraison ${order.shippingZone.name}` : ""}
                  </CardDescription>
                </div>
                <Badge variant={statusUi.badgeVariant}>{statusUi.badgeLabel}</Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                {order.orderItems.length > 0 && (
                  <ul className="divide-y rounded-lg border">
                    {order.orderItems.map((item) => (
                      <li key={item.id} className="flex items-center gap-3 p-3">
                        <div className="size-14 shrink-0 overflow-hidden rounded-md border bg-muted">
                          <img src={firstImage(item.product.images)} alt={item.product.name} className="size-full object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-sm font-medium leading-snug">{item.product.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.quantity} × {fmt(item.price)}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-semibold">{fmt(item.price * item.quantity)}</p>
                      </li>
                    ))}
                  </ul>
                )}

                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Articles</dt>
                    <dd>{fmt(itemsSubtotal)}</dd>
                  </div>
                  {order.shippingZone && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">Livraison · {order.shippingZone.name}</dt>
                      <dd>{fmt(order.shippingFee)}</dd>
                    </div>
                  )}
                  <Separator />
                  <div className="flex items-end justify-between gap-4 pt-1">
                    <dt className="text-muted-foreground">Montant total</dt>
                    <dd className="text-2xl font-bold">{fmt(order.totalAmount)}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          </div>

          {/* Colonne latérale */}
          <div className="flex flex-col gap-6 lg:sticky lg:top-[124px] lg:self-start">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Numéro de commande</CardTitle>
                <CardDescription>Conservez-le précieusement pour suivre votre commande.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/50 p-3">
                  <p className="break-all font-mono text-lg font-semibold">{order.orderNumber}</p>
                  <CopyOrderNumberButton orderNumber={order.orderNumber} />
                </div>
                {(paymentState === "APPROVED" || paymentState === "PENDING") && (
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <Package className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>
                        Pour suivre l&apos;avancement de votre commande en temps réel, copiez le numéro de commande et collez-le sur notre page de suivi.
                      </span>
                    </li>
                  </ul>
                )}
                <div className="grid gap-2">
                  {(paymentState === "APPROVED" || paymentState === "PENDING") && (
                    <Button asChild className="w-full">
                      <Link href="/suivi-commande">
                        <Search /> Aller au suivi de commande
                      </Link>
                    </Button>
                  )}
                  {order.invoiceNumber && (
                    <Button asChild variant="outline" className="w-full">
                      <a href={invoicePath(order.orderNumber)} target="_blank" rel="noopener noreferrer">
                        <FileText /> Télécharger la facture
                      </a>
                    </Button>
                  )}
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/compte">
                      Suivre ma commande <ArrowRight />
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="w-full">
                    <Link href="/">
                      <Home /> Retour à l&apos;accueil
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                  <MessageCircle className="size-5 text-primary" /> Une question ?
                </CardTitle>
                <CardDescription>
                  Vous avez une question sur votre commande <span className="font-medium text-foreground">{order.orderNumber}</span> ?
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline" className="w-full">
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                    <Phone /> Contacter l&apos;équipe sur WhatsApp
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
}
