import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request } from "express";
import type { AuthUser } from "./auth-user.js";
import { AuthClient } from "./auth-client.js";

type AuthenticatedRequest = Request & { authUser?: AuthUser };

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authClient: AuthClient) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = await this.authClient.verify(request.headers.cookie);
    if (!user) {
      throw new UnauthorizedException("Debes iniciar sesión para continuar.");
    }
    request.authUser = user;
    return true;
  }
}
