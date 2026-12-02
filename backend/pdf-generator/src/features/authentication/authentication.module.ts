import { Module } from '@nestjs/common';
import { AuthClient } from './auth-client.js';
import { AuthGuard } from './auth.guard.js';

@Module({
  providers: [AuthClient, AuthGuard],
  exports: [AuthGuard, AuthClient],
})
export class AuthenticationModule {}
