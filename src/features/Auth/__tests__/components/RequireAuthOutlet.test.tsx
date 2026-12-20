import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { makeJwt } from "@/lib/utils/tests/makeJwt";
import { AUTH_STORAGE_KEY, getAuthToken, signIn } from "@/lib/auth/authSession";
import RequireAuthOutlet from "@/features/Auth/components/RequireAuthOutlet";

describe("RequireAuthOutlet", () => {
  const setup = () => {
    const router = createMemoryRouter(
      [
        {
          element: <RequireAuthOutlet fallbackPath="/login" />,
          children: [{ path: "/user", element: <p>Member area</p> }],
        },
        { path: "/login", element: <p>Login page</p> },
      ],
      { initialEntries: ["/user"] }
    );
    render(<RouterProvider router={router} />);
    return router;
  };

  beforeEach(() => {
    localStorage.clear();
  });

  it("should render the protected route with a valid session", () => {
    signIn(makeJwt());

    setup();

    expect(screen.getByText("Member area")).toBeInTheDocument();
  });

  it("should redirect a guest to the fallback path", () => {
    const router = setup();

    expect(screen.getByText("Login page")).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/login");
  });

  it("should redirect on an expired token and leave it to MainLayout", () => {
    const expired = makeJwt({ expiresIn: -60 });
    localStorage.setItem(AUTH_STORAGE_KEY, expired);

    setup();

    expect(screen.getByText("Login page")).toBeInTheDocument();
    // MainLayout le voit encore et annonce la session expirée.
    expect(getAuthToken()).toBe(expired);
  });
});
