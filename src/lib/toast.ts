import { toast as sonner } from "sonner";

// Un seul message à la fois : chaque nouveau toast ferme le précédent et prend sa place,
// même si on clique plusieurs fois de suite (ex. « Ajouter au panier »).
type Show = typeof sonner.success;

const single =
  (show: Show): Show =>
  (message, data) => {
    sonner.dismiss();
    return show(message, data);
  };

export const toast = {
  success: single(sonner.success),
  error: single(sonner.error),
  info: single(sonner.info),
  warning: single(sonner.warning),
  loading: single(sonner.loading),
  message: single(sonner.message),
  dismiss: sonner.dismiss,
};
