import { Module } from "@nestjs/common";
import { Pool } from "pg";
import { AUTH_REPOSITORY } from "./application/auth.repository.js";
import { AuthService } from "./application/auth.service.js";
import { PostgresAuthRepository } from "./infrastructure/postgres-auth.repository.js";
import { AuthController } from "./presentation/auth.controller.js";

const poolProvider = {
  provide: Pool,
  useFactory: (): Pool => {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("La variable de entorno DATABASE_URL es obligatoria.");
    }
    return new Pool({ connectionString });
  },
};

@Module({
  controllers: [AuthController],
  providers: [
    poolProvider,
    PostgresAuthRepository,
    {
      provide: AUTH_REPOSITORY,
      useExisting: PostgresAuthRepository,
    },
    AuthService,
  ],
})
export class AuthModule {}
