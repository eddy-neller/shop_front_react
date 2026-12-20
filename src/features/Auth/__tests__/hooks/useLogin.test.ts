import "@/lib/utils/tests/mocks/mockAuthHelper";
import "@/lib/utils/tests/mocks/mockRouterHelper";
import "@/lib/utils/tests/mocks/mockToastHelper";
import { toast } from "@/lib/utils/tests/mocks/mockToastHelper";
import { navigate } from "@/lib/utils/tests/mocks/mockRouterHelper";
import { signIn } from "@/lib/utils/tests/mocks/mockAuthHelper";
import { waitFor } from "@testing-library/react";
import { renderHookTest } from "@/lib/utils/tests/renderHook";
import {
  makeAxiosError,
  makeRateLimitError429,
} from "@/lib/utils/tests/axiosHelper";
import { AxiosError } from "axios";
import { useLogin } from "@/features/Auth/hooks/useLogin";
import { login } from "@/features/Auth/lib/api/auth";
import { vi, type Mock } from "vitest";

vi.mock("@/features/Auth/lib/api/auth", () => ({
  login: vi.fn(),
}));

const mockLogin = login as Mock;

describe("useLogin", () => {
  const mockToken = "mock.jwt.token";
  const mockLoginResponse = { accessToken: mockToken };

  const setup = () => renderHookTest({ useHook: () => useLogin() });

  beforeEach(() => {
    signIn.mockReturnValue(true);
  });

  describe("Initial state", () => {
    it("should return login function and initial states", () => {
      const { result } = setup();

      expect(result.current.login).toBeDefined();
      expect(typeof result.current.login).toBe("function");
      expect(result.current.isPending).toBe(false);
      expect(result.current.isError).toBe(false);
      expect(result.current.error).toBeNull();
    });
  });

  describe("Successful login", () => {
    it("should call the login API with provided credentials", async () => {
      mockLogin.mockResolvedValueOnce(mockLoginResponse);

      const { result } = setup();

      result.current.login({
        email: "test@example.com",
        password: "password123",
      });

      await waitFor(() => {
        expect(mockLogin).toHaveBeenCalledWith({
          email: "test@example.com",
          password: "password123",
        });
      });
    });

    it("should call signIn with the access token", async () => {
      mockLogin.mockResolvedValueOnce(mockLoginResponse);

      const { result } = setup();

      result.current.login({
        email: "test@example.com",
        password: "password123",
      });

      await waitFor(() => {
        expect(signIn).toHaveBeenCalledWith(mockToken);
      });
    });

    it("should navigate to /user with replace after successful login", async () => {
      mockLogin.mockResolvedValueOnce(mockLoginResponse);

      const { result } = setup();

      result.current.login({
        email: "test@example.com",
        password: "password123",
      });

      await waitFor(() => {
        expect(navigate).toHaveBeenCalledWith("/user", { replace: true });
      });
    });

    it("should not display error toast on successful login", async () => {
      mockLogin.mockResolvedValueOnce(mockLoginResponse);

      const { result } = setup();

      result.current.login({
        email: "test@example.com",
        password: "password123",
      });

      await waitFor(() => {
        expect(navigate).toHaveBeenCalled();
      });

      expect(toast.error).not.toHaveBeenCalled();
    });
  });

  describe("Login errors", () => {
    it.each([
      [
        401,
        "Identifiants invalides",
        "Vérifiez votre email et votre mot de passe.",
      ],
      [
        403,
        "Compte non activé",
        "Activez votre compte avec le lien reçu par email avant de vous connecter.",
      ],
      [
        423,
        "Compte verrouillé",
        "Votre compte est temporairement verrouillé. Réessayez plus tard.",
      ],
    ])("should explain a %i refusal", async (status, title, description) => {
      mockLogin.mockRejectedValueOnce(
        makeAxiosError(status, "Refused", { detail: "refused" })
      );
      const { result } = setup();

      result.current.login({
        email: "test@example.com",
        password: "password123",
      });

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith(title, { description });
      });
    });

    it("should not blame the credentials when the gateway limits sign-ins", async () => {
      mockLogin.mockRejectedValueOnce(makeRateLimitError429());
      const { result } = setup();

      result.current.login({
        email: "test@example.com",
        password: "password123",
      });

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith(
          "Limite de requêtes atteinte",
          {
            description: "Trop de requêtes. Veuillez réessayer plus tard.",
          }
        );
      });
      expect(toast.error).not.toHaveBeenCalledWith(
        "Identifiants invalides",
        expect.anything()
      );
    });

    it.each([
      [
        "a server error",
        makeAxiosError(500, "Internal Server Error", {}),
        "Erreur serveur",
      ],
      [
        "a network error",
        new AxiosError("Network Error", "ERR_NETWORK"),
        "Erreur de connexion",
      ],
    ])(
      "should not blame the credentials on %s",
      async (_case, error, title) => {
        mockLogin.mockRejectedValueOnce(error);
        const { result } = setup();

        result.current.login({
          email: "test@example.com",
          password: "password123",
        });

        await waitFor(() => {
          expect(toast.error).toHaveBeenCalledWith(title, expect.anything());
        });
        expect(toast.error).not.toHaveBeenCalledWith(
          "Identifiants invalides",
          expect.anything()
        );
      }
    );

    it("should display error toast when signIn returns false", async () => {
      mockLogin.mockResolvedValueOnce(mockLoginResponse);
      signIn.mockReturnValueOnce(false);

      const { result } = setup();

      result.current.login({
        email: "test@example.com",
        password: "password123",
      });

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith("Connexion impossible", {
          description:
            "Une erreur est survenue lors de la création de la session.",
        });
      });
    });

    it("should not navigate when login fails", async () => {
      mockLogin.mockRejectedValueOnce(new Error("Bad credentials"));

      const { result } = setup();

      result.current.login({
        email: "test@example.com",
        password: "wrongpassword",
      });

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalled();
      });

      expect(navigate).not.toHaveBeenCalled();
    });
  });

  describe("Loading state", () => {
    it("should set isPending to true while login is in progress", async () => {
      mockLogin.mockImplementationOnce(
        () =>
          new Promise((resolve) =>
            setTimeout(() => resolve(mockLoginResponse), 100)
          )
      );

      const { result } = setup();

      result.current.login({
        email: "test@example.com",
        password: "password123",
      });

      await waitFor(() => {
        expect(result.current.isPending).toBe(true);
      });

      await waitFor(() => {
        expect(result.current.isPending).toBe(false);
      });
    });
  });

  describe("Error state", () => {
    it("should set isError to true when login fails", async () => {
      mockLogin.mockRejectedValueOnce(new Error("Bad credentials"));

      const { result } = setup();

      result.current.login({
        email: "test@example.com",
        password: "wrongpassword",
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });

    it("should set error object when login fails", async () => {
      mockLogin.mockRejectedValueOnce(new Error("Bad credentials"));

      const { result } = setup();

      result.current.login({
        email: "test@example.com",
        password: "wrongpassword",
      });

      await waitFor(() => {
        expect(result.current.error).toBeDefined();
      });
    });
  });

  describe("Multiple login attempts", () => {
    it("should handle multiple sequential login calls", async () => {
      mockLogin
        .mockResolvedValueOnce(mockLoginResponse)
        .mockResolvedValueOnce(mockLoginResponse);

      const { result } = setup();

      result.current.login({
        email: "test@example.com",
        password: "password123",
      });

      await waitFor(() => {
        expect(mockLogin).toHaveBeenCalledTimes(1);
      });

      result.current.login({
        email: "test@example.com",
        password: "password123",
      });

      await waitFor(() => {
        expect(mockLogin).toHaveBeenCalledTimes(2);
      });
    });
  });
});
