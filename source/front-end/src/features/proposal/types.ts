import type { ProposalStatus } from '../../pages/proposals/types'

interface EmployeeInput {
  re: number
  name: string
  shift: string
}

export interface Employee {
  re: number
  name: string
  role: string
  shift: string
}

export interface Proposal {
  id: number
  description: string
  status: string
  createdAt: Date
  employees: Employee[]
}

export interface ProposalAttachment {
  id: number
  storedName: string
  originalName: string
  sizeBytes: number
  uploadedAt: Date
}

export interface ProposalDetailed {
  id: number
  description: string
  status: string
  createdAt: Date
  adminReviewedAt: Date
  championReviewedAt: Date
  implementationStartedAt: Date
  completedAt: Date
  notes: string | null
  rejectionNote: string | null
  rewardAmount: number | null
  isCustomReward: boolean
  isLegacy: boolean
  isActive: boolean
  requiresImplementation: boolean
  suggestions: [
    {
      employeeName: string
      employeeRe: number
      employeeShift?: string
      employee?: Employee
    },
  ]
  area: {
    id: number
    name: string
  }
  category: {
    id: number
    name: string
    categoryReward: number
  }
  champion: Employee | null
  manager: Employee | null
  attachments: ProposalAttachment[]
}

export interface ProposalDetailedPaginationResponse {
  proposals: ProposalDetailed[]
  totalCount: number
}

export interface PublicSuggestion {
  id: number
  description: string
  status: string
  createdAt: string
  area: {
    name: string
  }
  category: {
    name: string
  } | null
}

export interface PublicSuggestionSearchParams {
  re?: number
  employeeName?: string
}

export interface ProposalDetailedQueryParams extends Pagination {
  id?: number
  re?: number
  employeeName?: string
  managerName?: string
  championName?: string
  description?: string
  dateFrom?: string
  dateTo?: string
  status?: string
  categoryId?: number
  areaId?: number
  includeInactive?: boolean
}

export interface CreateProposalRequest {
  description: string
  employees: EmployeeInput[]
  areaId: number
}

export interface UpdateProposalWithManagerRequest {
  managerRe: number
  areaId: number
  categoryId: number
  isImplemented: boolean
}

export interface UpdateProposalWithChampionRequest {
  championRe: number
  managerNotes?: string
}

export interface AdminUpdateProposalWithChampionRequest extends UpdateProposalWithChampionRequest {
  areaId: number
  categoryId: number
}

export interface FinishProposalRequest {
  status: string
  customRewardAmount?: number
  rejectionNote?: string
}

export interface UpdateProposalNotesRequest {
  notes?: string
}

export interface Pagination {
  limit: number
  offset: number
}

export interface ProposalWithSuggestions {
  id: number
  description: string
  status: ProposalStatus
  createdAt: Date
  notes?: string | null
  managerNotes?: string | null
  isCustomReward: boolean
  rewardAmount: number
  suggestions: [
    {
      employeeName: string
      employeeRe: number
      employeeShift?: string
      employee?: Employee
    },
  ]
  area: {
    id: number
    name: string
  }
  category: {
    id: number
    name: string
    categoryReward: number
  }
}
