import {
  AuthValidationError,
  parseLogin,
  parseRegistration,
} from "./auth-user.js";

describe("auth user input", () => {
  it("normalizes valid registration and rejects role escalation fields", () => {
    expect(
      parseRegistration({
        fullName: " Ana Pérez ",
        email: "ANA@EXAMPLE.COM",
        password: "secure-password",
      }),
    ).toEqual({
      fullName: "Ana Pérez",
      email: "ana@example.com",
      password: "secure-password",
    });

    expect(() =>
      parseRegistration({
        fullName: "Ana",
        email: "ana@example.com",
        password: "secure-password",
        role: "administrador",
      }),
    ).toThrow(AuthValidationError);
  });

  it.each([
    [{ fullName: "", email: "ana@example.com", password: "12345678" }],
    [{ fullName: "Ana", email: "mal-formado", password: "12345678" }],
    [{ fullName: "Ana", email: "ana@example.com", password: "1234567" }],
  ])("rejects invalid registration data %#", (input) => {
    expect(() => parseRegistration(input)).toThrow(AuthValidationError);
  });

  it("normalizes login email", () => {
    expect(
      parseLogin({ email: " ANA@example.com ", password: "pass" }),
    ).toEqual({ email: "ana@example.com", password: "pass" });
  });
});
