import { Action, SubjectType, defineAbilityFor } from "@/lib/utils/ability";

describe("defineAbilityFor", () => {
  it("should grant inherited permissions to an admin", () => {
    const ability = defineAbilityFor({ id: "1", roles: ["ROLE_ADMIN"] });

    expect(ability.can(Action.READ, SubjectType.ADMIN_CONTENT)).toBe(true);
    expect(ability.can(Action.READ, SubjectType.MODERATOR_CONTENT)).toBe(true);
    expect(ability.can(Action.READ, SubjectType.MEMBER_CONTENT)).toBe(true);
  });

  it("should ignore a role the frontend does not know", () => {
    const ability = defineAbilityFor({
      id: "1",
      roles: ["ROLE_SUPERADMIN", "ROLE_USER"],
    });

    expect(ability.can(Action.READ, SubjectType.MEMBER_CONTENT)).toBe(true);
    expect(ability.can(Action.READ, SubjectType.ADMIN_CONTENT)).toBe(false);
  });

  it("should grant nothing when every role is unknown", () => {
    const ability = defineAbilityFor({ id: "1", roles: ["ROLE_GHOST"] });

    expect(ability.rules).toEqual([]);
  });

  it.each(["ROLE_USER", "ROLE_MODERATEUR", "ROLE_ADMIN"])(
    "should allow %s to propose a partner",
    (role) => {
      const ability = defineAbilityFor({ id: "1", roles: [role] });
      expect(ability.can(Action.CREATE, SubjectType.PARTNER)).toBe(true);
      expect(ability.can(Action.UPDATE, SubjectType.PARTNER)).toBe(false);
    }
  );

  it("should grant nothing without a user", () => {
    expect(defineAbilityFor(null).rules).toEqual([]);
  });
});
