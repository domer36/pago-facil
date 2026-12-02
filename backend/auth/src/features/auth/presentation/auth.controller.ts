import {
  BadRequestException,
  ConflictException,
  Controller,
  Delete,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request, Response } from "express";
import {
  AuthValidationError,
  EmailAlreadyRegisteredError,
  InvalidCredentialsError,
} from "../domain/auth-user.js";
import { AuthService } from "../application/auth.service.js";

export const SESSION_COOKIE = "paga_facil_session";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  async register(@Req() request: Request) {
    try {
      return await this.authService.register(request.body);
    } catch (error) {
      this.throwHttpError(error);
    }
  }

  @Post("login")
  async login(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    try {
      const session = await this.authService.login(request.body);
      response.cookie(SESSION_COOKIE, session.token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.AUTH_COOKIE_SECURE === "true",
        path: "/",
      });
      return session.user;
    } catch (error) {
      this.throwHttpError(error);
    }
  }

  @Get("session")
  async session(@Req() request: Request) {
    const user = await this.authService.verifySession(
      readSessionToken(request),
    );
    if (!user) {
      throw new UnauthorizedException("La sesión no es válida o ha expirado.");
    }
    return user;
  }

  @Post("verify")
  async verify(@Req() request: Request) {
    return this.session(request);
  }

  @Delete("logout")
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ message: string }> {
    await this.authService.logout(readSessionToken(request));
    response.clearCookie(SESSION_COOKIE, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.AUTH_COOKIE_SECURE === "true",
      path: "/",
    });
    return { message: "La sesión se cerró correctamente." };
  }

  private throwHttpError(error: unknown): never {
    if (error instanceof AuthValidationError) {
      throw new BadRequestException(error.message);
    }
    if (error instanceof EmailAlreadyRegisteredError) {
      throw new ConflictException(error.message);
    }
    if (error instanceof InvalidCredentialsError) {
      throw new UnauthorizedException(error.message);
    }
    throw error;
  }
}

function readSessionToken(request: Request): string | undefined {
  const cookieHeader = request.headers.cookie;
  if (!cookieHeader) {
    return undefined;
  }
  const cookie = cookieHeader
    .split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith(`${SESSION_COOKIE}=`));
  if (!cookie) {
    return undefined;
  }
  try {
    return decodeURIComponent(cookie.slice(SESSION_COOKIE.length + 1));
  } catch {
    return undefined;
  }
}
