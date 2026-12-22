import { createContext, use, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";

// L'élément à qui rendre le focus. Un élément de menu disparaît avec son
// menu : on retient alors le bouton qui l'ouvre (`aria-controls`, posé par
// Radix).
const focusOrigin = (): HTMLElement | null => {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) return null;
  const menu = active.closest<HTMLElement>('[role="menu"]');
  if (menu?.id) {
    const trigger = [
      ...document.querySelectorAll<HTMLElement>("[aria-controls]"),
    ].find((element) => element.getAttribute("aria-controls") === menu.id);
    if (trigger) return trigger;
  }
  return active;
};

export interface ConfirmOptions {
  // La question posée (« Supprimer ce commentaire ? »).
  title: string;
  description?: string;
  // Libellé du bouton qui valide ; « Confirmer » par défaut.
  confirmLabel?: string;
  // Action qui supprime ou retire : le bouton qui valide passe en rouge.
  destructive?: boolean;
}

export type Confirm = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<Confirm | undefined>(undefined);
ConfirmContext.displayName = "ConfirmContext";

/**
 * Demande une confirmation dans la boîte du site, à la place de
 * `window.confirm` : `if (!(await confirm({ title }))) return;`.
 */
export const useConfirm = () => {
  const ctx = use(ConfirmContext);
  if (!ctx) throw new Error("useConfirm must be used within a ConfirmProvider");
  return ctx;
};

interface ConfirmProviderProps {
  children: ReactNode;
}

// Une seule boîte pour tout le site : la question en attente et la promesse
// qu'elle tranche.
export const ConfirmProvider = ({ children }: ConfirmProviderProps) => {
  const { t } = useTranslation("common");
  const [open, setOpen] = useState(false);
  // Gardées après la fermeture, pour que le texte ne disparaisse pas pendant
  // l'animation.
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolveRef = useRef<((confirmed: boolean) => void) | null>(null);
  // Sans déclencheur Radix, la boîte ne sait pas où rendre le focus : à
  // l'élément qui l'avait quand la question a été posée.
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const settle = (confirmed: boolean) => {
    resolveRef.current?.(confirmed);
    resolveRef.current = null;
    setOpen(false);
  };

  const confirm: Confirm = (next) => {
    // Une question encore ouverte est abandonnée : elle vaut un refus.
    resolveRef.current?.(false);
    returnFocusRef.current = focusOrigin();
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
      setOptions(next);
      setOpen(true);
    });
  };

  return (
    <ConfirmContext value={confirm}>
      {children}
      <AlertDialog
        open={open}
        onOpenChange={(next) => {
          if (!next) settle(false);
        }}
      >
        <AlertDialogContent
          // Sans description, la question seule : Radix attend alors
          // `aria-describedby` explicitement vide.
          {...(options?.description ? {} : { "aria-describedby": undefined })}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            const origin = returnFocusRef.current;
            returnFocusRef.current = null;
            if (origin?.isConnected) origin.focus();
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{options?.title}</AlertDialogTitle>
            {options?.description && (
              <AlertDialogDescription>
                {options.description}
              </AlertDialogDescription>
            )}
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("buttons.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className={
                options?.destructive
                  ? buttonVariants({ variant: "destructive" })
                  : undefined
              }
              onClick={() => settle(true)}
            >
              {options?.confirmLabel ?? t("buttons.confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ConfirmContext>
  );
};
