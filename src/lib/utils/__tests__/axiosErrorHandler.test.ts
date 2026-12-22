import "@/lib/utils/tests/mocks/mockToastHelper";

import { toast } from "@/lib/utils/tests/mocks/mockToastHelper";

import { vi } from "vitest";

import {
  makeAxiosError,
  makeValidationError422,
} from "@/lib/utils/tests/axiosHelper";

import { handleAxiosError } from "@/lib/utils/axiosErrorHandler";

interface FormValues {
  email: string;
  username: string;
}

describe("handleAxiosError", () => {
  describe("on 422 validation error", () => {
    it("should map each violation onto its form field", () => {
      const setError = vi.fn();

      handleAxiosError<FormValues>(
        makeValidationError422([
          { propertyPath: "email", message: "Already used." },
          { propertyPath: "username", message: "Too short." },
        ]),
        setError,
        true
      );

      expect(setError).toHaveBeenCalledWith("email", {
        type: "server",
        message: "Already used.",
      });
      expect(setError).toHaveBeenCalledWith("username", {
        type: "server",
        message: "Too short.",
      });
      expect(toast.error).toHaveBeenCalledWith("Erreur de validation", {
        description: "Veuillez vérifier les champs du formulaire.",
      });
    });

    it("should not call setError when the violations are malformed", () => {
      const setError = vi.fn();
      const error = makeAxiosError(422, "Unprocessable Entity", {
        violations: [{ propertyPath: "email" }],
      });

      handleAxiosError<FormValues>(error, setError, true, "Fallback");

      expect(setError).not.toHaveBeenCalled();
      expect(toast.error).toHaveBeenCalledWith("Erreur", {
        description: "Fallback",
      });
    });
  });

  describe("on other errors", () => {
    it("should show the backend message when it is a string", () => {
      handleAxiosError(
        makeAxiosError(400, "Bad Request", { message: "Invalid token." }),
        undefined,
        true,
        "Fallback"
      );

      expect(toast.error).toHaveBeenCalledWith("Erreur", {
        description: "Invalid token.",
      });
    });

    it("should show the detail of an API Platform conflict", () => {
      handleAxiosError(
        makeAxiosError(409, "Conflict", {
          title: "An error occurred",
          detail: "This member has already sent you a request.",
          status: 409,
        }),
        undefined,
        true,
        "Fallback"
      );

      expect(toast.error).toHaveBeenCalledWith("Erreur", {
        description: "This member has already sent you a request.",
      });
    });

    it("should fall back to the default message when the body has no string message", () => {
      handleAxiosError(
        makeAxiosError(400, "Bad Request", { message: 42 }),
        undefined,
        true,
        "Fallback"
      );

      expect(toast.error).toHaveBeenCalledWith("Erreur", {
        description: "Fallback",
      });
    });

    it("should show the default message for a non-Axios error", () => {
      handleAxiosError(new Error("boom"), undefined, true, "Fallback");

      expect(toast.error).toHaveBeenCalledWith("Fallback");
    });
  });
});
