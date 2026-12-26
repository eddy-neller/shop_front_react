import { isAxiosError } from "axios";
import { toast } from "sonner";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import i18n from "@/i18n";
import { getErrorMessage, getViolations } from "@/lib/utils/apiErrorPayload";

export type { Violation } from "@/lib/utils/apiErrorPayload";

// Textes de `common`, chargé au démarrage : ils sont là quelle que soit la page.
type CommonError =
  "rateLimit" | "validation" | "forbidden" | "notFound" | "server" | "network";

const showError = (error: CommonError) =>
  toast.error(i18n.t(`errors.${error}.title`), {
    description: i18n.t(`errors.${error}.description`),
  });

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
      toast.error(defaultMessage || i18n.t("errors.generic"));
    }
    return;
  }

  const response = error.response;

  if (response?.status === 429) {
    if (showToast) showError("rateLimit");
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

    if (showToast) showError("validation");
    return;
  }

  if (response?.status === 403) {
    if (showToast) showError("forbidden");
    return;
  }

  if (response?.status === 404) {
    if (showToast) showError("notFound");
    return;
  }

  if (response?.status && response.status >= 500) {
    if (showToast) showError("server");
    return;
  }

  if (!response) {
    if (showToast) showError("network");
    return;
  }

  if (showToast) {
    const errorMessage = getErrorMessage(response.data) || defaultMessage;

    toast.error(i18n.t("errors.title"), {
      description: errorMessage || i18n.t("errors.generic"),
    });
  }
};
