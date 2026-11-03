import { describe, vi, test, beforeEach, expect } from 'vitest'
import prisma from '../../../lib/__mocks__/prisma'
import { PrismaRoleRepository } from '../../../repositories/role.repository'

vi.mock('../../../lib/prisma')

describe('PrismaRoleRepository', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  test('should create a new role with name', async () => {
    const roleRepository = new PrismaRoleRepository()
    await roleRepository.create('Admin')

    expect(prisma.role.create).toHaveBeenCalledWith({
      data: {
        name: 'Admin',
      },
    })
  })

  test('should find all roles', async () => {
    const roleRepository = new PrismaRoleRepository()
    await roleRepository.findAll()
    expect(prisma.role.findMany).toHaveBeenCalled()
  })

  test('should find a role by id', async () => {
    const roleRepository = new PrismaRoleRepository()
    await roleRepository.findById(1)
    expect(prisma.role.findUnique).toHaveBeenCalledWith({
      where: { id: 1 },
    })
  })

  test('should delete a role by id', async () => {
    const roleRepository = new PrismaRoleRepository()
    await roleRepository.delete(1)
    expect(prisma.role.delete).toHaveBeenCalledWith({
      where: { id: 1 },
    })
  })

  test('should update a role by id', async () => {
    const roleRepository = new PrismaRoleRepository()
    await roleRepository.update(1, 'Editor')
    expect(prisma.role.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { name: 'Editor' },
    })
  })
})
