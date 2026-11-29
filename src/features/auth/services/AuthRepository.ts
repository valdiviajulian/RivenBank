import { db } from "@/src/db";
import type { User } from "../types";

export interface IAuthRepository {
  userExist(email: string): Promise<User | undefined>;
}

class AuthRepository implements IAuthRepository {
  async userExist(email: string) {
    return await db.query.users.findFirst({
      // Authentication lookups do not need private registration details.
      columns: {
        id: true,
        name: true,
        email: true,
        role: true,
        emailVerified: true,
        image: true,
        createdAt: true,
        updatedAt: true,
      },
      where: (users, { eq }) => eq(users.email, email),
    });
  }
}

export const authRepository = new AuthRepository();
