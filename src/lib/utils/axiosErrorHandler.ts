import { isAxiosError } from "axios";
import { toast } from "sonner";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { getErrorMessage, getViolations } from "@/lib/utils/apiErrorPayload";

export type { Violation } from "@/lib/utils/apiErrorPayload";

/**
 * Centralized error handler for Axios errors
 * Handles common error patterns like 429 (rate limit) and 422 (validation errors)
 */
export const handleAxiosError = <TFieldValues extends FieldValues>(
  error: unknown,
  setError?: UseFormSetError<TFieldValues>,
  showToast?: boolean,
  defaultMessage?: string
): void => {
  // `<unknown>` : sans lui, `response.data` serait typé `any`
  if (!isAxiosError<unknown>(error)) {
    if (showToast) {
      toast.error(defaultMessage || "Une erreur est survenue");
    }
    return;
  }

  const response = error.response;

  if (response?.status === 429) {
    const message = "Trop de requêtes. Veuillez réessayer plus tard.";
    if (showToast) {
      toast.error("Limite de requêtes atteinte", {
        description: message,
      });
    }
    return;
  }

  const violations =
    response?.status === 422 ? getViolations(response.data) : undefined;

  if (violations) {
    if (setError) {
      violations.forEach((violation) => {
        // Le nom du champ vient du serveur : on ne peut que le supposer valide
        setError(violation.propertyPath as Path<TFieldValues>, {
          type: "server",
          message: violation.message,
        });
      });
    }

    if (showToast) {
      toast.error("Erreur de validation", {
        description: "Veuillez vérifier les champs du formulaire.",
      });
    }
    return;
  }

  if (response?.status === 403) {
    const message = "Vous n'avez pas la permission d'effectuer cette action.";
    if (showToast) {
      toast.error("Accès refusé", {
        description: message,
      });
    }
    return;
  }

  if (response?.status === 404) {
    const message = "La ressource demandée n'a pas été trouvée.";
    if (showToast) {
      toast.error("Ressource introuvable", {
        description: message,
      });
    }
    return;
  }

  if (response?.status && response.status >= 500) {
    const message =
      "Une erreur serveur est survenue. Veuillez réessayer plus tard.";
    if (showToast) {
      toast.error("Erreur serveur", {
        description: message,
      });
    }
    return;
  }

  if (!response) {
    const message = "Erreur réseau. Veuillez vérifier votre connexion.";
    if (showToast) {
      toast.error("Erreur de connexion", {
        description: message,
      });
    }
    return;
  }

  if (showToast) {
    const errorMessage = getErrorMessage(response.data) || defaultMessage;

    toast.error("Erreur", {
      description: errorMessage || "Une erreur est survenue.",
    });
  }
};
