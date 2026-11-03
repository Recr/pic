import { prisma } from '../lib/prisma'

class PrismaRoleRepository {
  public async create(name: string) {
    const role = await prisma.role.create({
      data: {
        name,
      },
    })
    return role
  }

  public async findAll() {
    const roles = await prisma.role.findMany()
    return roles
  }

  public async findById(id: number) {
    const role = await prisma.role.findUnique({
      where: { id },
    })
    return role
  }

  public async delete(id: number) {
    const role = await prisma.role.delete({
      where: { id },
    })
    return role
  }

  public async update(id: number, name: string) {
    const role = await prisma.role.update({
      where: { id },
      data: { name },
    })
    return role
  }
}

export { PrismaRoleRepository }
