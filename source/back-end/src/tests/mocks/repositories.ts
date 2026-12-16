import { vi } from 'vitest'

export interface ProposalRepositoryMock {
  findAllFiltered: ReturnType<typeof vi.fn>
  findAllWithEmployees: ReturnType<typeof vi.fn>
  findAllDetailed: ReturnType<typeof vi.fn>
  findPublicSuggestions: ReturnType<typeof vi.fn>
  findAllWithoutChampion: ReturnType<typeof vi.fn>
  findById: ReturnType<typeof vi.fn>
  findByCategoryId: ReturnType<typeof vi.fn>
  createWithSuggestions: ReturnType<typeof vi.fn>
}

export const makeProposalRepositoryMock = (): ProposalRepositoryMock => ({
  findAllFiltered: vi.fn(),
  findAllWithEmployees: vi.fn(),
  findAllDetailed: vi.fn(),
  findPublicSuggestions: vi.fn(),
  findAllWithoutChampion: vi.fn(),
  findById: vi.fn(),
  findByCategoryId: vi.fn(),
  createWithSuggestions: vi.fn(),
})

export interface EmployeeRepositoryMock {
  findByRe: ReturnType<typeof vi.fn>
}

export const makeEmployeeRepositoryMock = (): EmployeeRepositoryMock => ({
  findByRe: vi.fn(),
})
