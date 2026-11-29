import { prisma } from "../utils/prisma";

export class UserRepository {
  async findByEmail(email: string) {
    return await prisma.user.findUnique({
      where: { email },
    });
  }

  async create(email: string, name: string, password: string) {
    return await prisma.user.create({
      data: { email, name, password },
    });
  }

  async findById(id: number) {
    return await prisma.user.findUnique({
      where: { id },
    });
  }
}
