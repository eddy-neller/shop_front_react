import { act, render, screen } from "@testing-library/react";
import { makeJwt } from "@/lib/utils/tests/makeJwt";
import { AbilityProvider, Can, useAbility } from "@/contexts/AbilityContext";
import { signIn, signOut } from "@/lib/auth/authSession";
import { Action, SubjectType } from "@/lib/utils/ability";

describe("AbilityProvider", () => {
  const setup = () =>
    render(
      <AbilityProvider>
        <Can I={Action.READ} a={SubjectType.MEMBER_CONTENT}>
          <p>Member area</p>
        </Can>
        <Can I={Action.READ} a={SubjectType.ADMIN_CONTENT}>
          <p>Admin area</p>
        </Can>
      </AbilityProvider>
    );

  afterEach(() => {
    act(() => signOut());
  });

  it("should grant nothing to a guest", () => {
    setup();

    expect(screen.queryByText("Member area")).not.toBeInTheDocument();
    expect(screen.queryByText("Admin area")).not.toBeInTheDocument();
  });

  it("should follow the session when the user signs in and out", () => {
    setup();

    act(() => {
      signIn(makeJwt({ roles: ["ROLE_USER"] }));
    });
    expect(screen.getByText("Member area")).toBeInTheDocument();
    expect(screen.queryByText("Admin area")).not.toBeInTheDocument();

    act(() => signOut());
    expect(screen.queryByText("Member area")).not.toBeInTheDocument();
  });

  it("should apply the new roles when another account signs in", () => {
    setup();

    act(() => {
      signIn(makeJwt({ sub: "member", roles: ["ROLE_USER"] }));
    });
    expect(screen.queryByText("Admin area")).not.toBeInTheDocument();

    act(() => {
      signIn(makeJwt({ sub: "admin", roles: ["ROLE_ADMIN"] }));
    });
    expect(screen.getByText("Admin area")).toBeInTheDocument();
  });

  it("should expose the session ability through useAbility", () => {
    const AdminProbe = () => {
      const ability = useAbility();
      return (
        <p>
          {ability.can(Action.READ, SubjectType.ADMIN_CONTENT)
            ? "admin allowed"
            : "admin denied"}
        </p>
      );
    };
    render(
      <AbilityProvider>
        <AdminProbe />
      </AbilityProvider>
    );
    expect(screen.getByText("admin denied")).toBeInTheDocument();

    act(() => {
      signIn(makeJwt({ roles: ["ROLE_ADMIN"] }));
    });
    expect(screen.getByText("admin allowed")).toBeInTheDocument();
  });
});
