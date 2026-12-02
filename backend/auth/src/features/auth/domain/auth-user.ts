export type UserRole = "asesor" | "administrador";

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
}

export interface RegisterUserInput {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export class AuthValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthValidationError";
  }
}

export class EmailAlreadyRegisteredError extends Error {
  constructor() {
    super("Ya existe una cuenta registrada con ese correo electrónico.");
    this.name = "EmailAlreadyRegisteredError";
  }
}

export class InvalidCredentialsError extends Error {
  constructor() {
    super("El correo electrónico o la contraseña no son válidos.");
    this.name = "InvalidCredentialsError";
  }
}

export function parseRegistration(input: unknown): RegisterUserInput {
  const body = asRecord(input);
  const unsupportedField = Object.keys(body).find(
    (field) => !["fullName", "email", "password"].includes(field),
  );
  if (unsupportedField) {
    throw new AuthValidationError(
      `El campo "${unsupportedField}" no está permitido.`,
    );
  }
  const fullName = parseText(body.fullName, "El nombre");
  if (fullName.length > 255) {
    throw new AuthValidationError("El nombre no puede exceder 255 caracteres.");
  }
  const email = parseText(body.email, "El correo electrónico").toLowerCase();
  if (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AuthValidationError(
      "El correo electrónico debe tener un formato válido.",
    );
  }
  if (typeof body.password !== "string" || body.password.length < 8) {
    throw new AuthValidationError(
      "La contraseña debe tener al menos 8 caracteres.",
    );
  }
  return { fullName, email, password: body.password };
}

export function parseLogin(input: unknown): LoginInput {
  const body = asRecord(input);
  if (
    typeof body.email !== "string" ||
    typeof body.password !== "string" ||
    !body.email.trim() ||
    !body.password
  ) {
    throw new AuthValidationError(
      "El correo electrónico y la contraseña son obligatorios.",
    );
  }
  return { email: body.email.trim().toLowerCase(), password: body.password };
}

function asRecord(input: unknown): Record<string, unknown> {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    throw new AuthValidationError("Los datos de la solicitud no son válidos.");
  }
  return input as Record<string, unknown>;
}

function parseText(input: unknown, label: string): string {
  if (typeof input !== "string" || !input.trim()) {
    throw new AuthValidationError(`${label} es obligatorio.`);
  }
  return input.trim();
}
