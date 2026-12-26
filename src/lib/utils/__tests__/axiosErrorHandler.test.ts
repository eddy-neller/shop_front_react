import "@/lib/utils/tests/mocks/mockToastHelper";

import { toast } from "@/lib/utils/tests/mocks/mockToastHelper";

import { vi } from "vitest";

import i18n from "@/i18n";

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
      expect(toast.error).toHaveBeenCalledWith("Validation error", {
        description: "Please check the form fields.",
      });
    });

    it("should not call setError when the violations are malformed", () => {
      const setError = vi.fn();
      const error = makeAxiosError(422, "Unprocessable Entity", {
        violations: [{ propertyPath: "email" }],
      });

      handleAxiosError<FormValues>(error, setError, true, "Fallback");

      expect(setError).not.toHaveBeenCalled();
      expect(toast.error).toHaveBeenCalledWith("Error", {
        description: "Fallback",
      });
    });
  });

  describe("on a failure shared by every form", () => {
    it.each([
      [429, "Request limit reached", "Limite de requêtes atteinte"],
      [403, "Access denied", "Accès refusé"],
      [404, "Resource not found", "Ressource introuvable"],
      [500, "Server error", "Erreur serveur"],
    ])(
      "should announce a %i in the language of the site",
      async (status, english, french) => {
        const error = makeAxiosError(status, "Refused", {});

        handleAxiosError(error, undefined, true);
        expect(toast.error).toHaveBeenLastCalledWith(english, {
          description: expect.any(String),
        });

        await i18n.changeLanguage("fr");
        handleAxiosError(error, undefined, true);
        expect(toast.error).toHaveBeenLastCalledWith(french, {
          description: expect.any(String),
        });
      }
    );
  });

  describe("on other errors", () => {
    it("should show the backend message when it is a string", () => {
      handleAxiosError(
        makeAxiosError(400, "Bad Request", { message: "Invalid token." }),
        undefined,
        true,
        "Fallback"
      );

      expect(toast.error).toHaveBeenCalledWith("Error", {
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

      expect(toast.error).toHaveBeenCalledWith("Error", {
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

      expect(toast.error).toHaveBeenCalledWith("Error", {
        description: "Fallback",
      });
    });

    it("should show the default message for a non-Axios error", () => {
      handleAxiosError(new Error("boom"), undefined, true, "Fallback");

      expect(toast.error).toHaveBeenCalledWith("Fallback");
    });
  });
});
