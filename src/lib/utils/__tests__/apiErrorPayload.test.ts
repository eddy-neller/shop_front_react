import { getErrorMessage, getViolations } from "@/lib/utils/apiErrorPayload";

describe("getErrorMessage", () => {
  it("should return the message when it is a string", () => {
    expect(getErrorMessage({ message: "Expired JWT Token" })).toBe(
      "Expired JWT Token"
    );
  });

  it("should read the detail of an API Platform problem", () => {
    expect(
      getErrorMessage({
        title: "An error occurred",
        detail: "This member has already sent you a request.",
        status: 409,
      })
    ).toBe("This member has already sent you a request.");
  });

  it("should prefer the message to the detail", () => {
    expect(getErrorMessage({ message: "Message", detail: "Detail" })).toBe(
      "Message"
    );
  });

  it("should return undefined when the message is not a string", () => {
    expect(getErrorMessage({ message: 42 })).toBeUndefined();
    expect(getErrorMessage({ message: { code: "x" } })).toBeUndefined();
    expect(getErrorMessage({ detail: 42 })).toBeUndefined();
  });

  it("should return undefined for a body that is not an object", () => {
    expect(getErrorMessage(undefined)).toBeUndefined();
    expect(getErrorMessage(null)).toBeUndefined();
    expect(getErrorMessage("Server error")).toBeUndefined();
    expect(getErrorMessage({})).toBeUndefined();
  });
});

describe("getViolations", () => {
  const violations = [
    { propertyPath: "email", message: "This value is already used." },
    { propertyPath: "username", message: "Too short." },
  ];

  it("should return the violations when every entry is well formed", () => {
    expect(getViolations({ violations })).toEqual(violations);
  });

  it("should return an empty list when the backend sends none", () => {
    expect(getViolations({ violations: [] })).toEqual([]);
  });

  it("should reject the whole list when one entry is malformed", () => {
    expect(
      getViolations({
        violations: [...violations, { propertyPath: "email" }],
      })
    ).toBeUndefined();
    expect(getViolations({ violations: [null] })).toBeUndefined();
  });

  it("should return undefined when violations is not an array", () => {
    expect(getViolations({ violations: "email" })).toBeUndefined();
    expect(getViolations({})).toBeUndefined();
    expect(getViolations(null)).toBeUndefined();
  });
});
