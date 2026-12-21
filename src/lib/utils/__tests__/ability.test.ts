import { subject } from "@casl/ability";
import { Action, SubjectType, defineAbilityFor } from "@/lib/utils/ability";

const newsComment = (userAccountId: string) =>
  subject(SubjectType.NEWS_COMMENT, { member: { userAccountId } });
const forumTopic = (userAccountId: string) =>
  subject(SubjectType.FORUM_TOPIC, { member: { userAccountId } });
const forumPost = (userAccountId: string) =>
  subject(SubjectType.FORUM_POST, { member: { userAccountId } });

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

  it("should let a member edit and delete only their own news comments", () => {
    const ability = defineAbilityFor({ id: "1", roles: ["ROLE_USER"] });

    expect(ability.can(Action.CREATE, SubjectType.NEWS_COMMENT)).toBe(true);
    expect(ability.can(Action.UPDATE, newsComment("1"))).toBe(true);
    expect(ability.can(Action.DELETE, newsComment("1"))).toBe(true);
    expect(ability.can(Action.UPDATE, newsComment("2"))).toBe(false);
    expect(ability.can(Action.DELETE, newsComment("2"))).toBe(false);
  });

  it("should deny a member a news comment whose author was deleted", () => {
    const ability = defineAbilityFor({ id: "1", roles: ["ROLE_USER"] });

    expect(
      ability.can(
        Action.UPDATE,
        subject(SubjectType.NEWS_COMMENT, { member: null })
      )
    ).toBe(false);
  });

  it.each(["ROLE_MODERATEUR", "ROLE_ADMIN"])(
    "should let %s edit and delete any news comment",
    (role) => {
      const ability = defineAbilityFor({ id: "1", roles: [role] });
      expect(ability.can(Action.UPDATE, newsComment("2"))).toBe(true);
      expect(ability.can(Action.DELETE, newsComment("2"))).toBe(true);
    }
  );

  it("should let a member write in the forum and edit only their own", () => {
    const ability = defineAbilityFor({ id: "1", roles: ["ROLE_USER"] });

    expect(ability.can(Action.CREATE, SubjectType.FORUM_TOPIC)).toBe(true);
    expect(ability.can(Action.CREATE, SubjectType.FORUM_POST)).toBe(true);
    expect(ability.can(Action.UPDATE, forumTopic("1"))).toBe(true);
    expect(ability.can(Action.UPDATE, forumPost("1"))).toBe(true);
    expect(ability.can(Action.UPDATE, forumTopic("2"))).toBe(false);
    expect(ability.can(Action.UPDATE, forumPost("2"))).toBe(false);
    // Comme sur en_develop : supprimer et modérer reste aux modérateurs.
    expect(ability.can(Action.DELETE, forumPost("1"))).toBe(false);
    expect(ability.can(Action.MODERATE, SubjectType.FORUM_TOPIC)).toBe(false);
  });

  it.each(["ROLE_MODERATEUR", "ROLE_ADMIN"])(
    "should let %s edit, delete and moderate the forum",
    (role) => {
      const ability = defineAbilityFor({ id: "1", roles: [role] });
      expect(ability.can(Action.UPDATE, forumTopic("2"))).toBe(true);
      expect(ability.can(Action.DELETE, forumTopic("2"))).toBe(true);
      expect(ability.can(Action.UPDATE, forumPost("2"))).toBe(true);
      expect(ability.can(Action.DELETE, forumPost("2"))).toBe(true);
      expect(ability.can(Action.MODERATE, SubjectType.FORUM_TOPIC)).toBe(true);
    }
  );

  it("should grant nothing without a user", () => {
    expect(defineAbilityFor(null).rules).toEqual([]);
  });
});
