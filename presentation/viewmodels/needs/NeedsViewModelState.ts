import type { NeedCategory } from "@/domain/entities/need/NeedCategory"
import type { NeedPriority } from "@/domain/entities/need/NeedPriority"
import type { NeedStatus } from "@/domain/entities/need/NeedStatus"

export type NeedCategoryFilter = "all" | NeedCategory

export type NeedPriorityFilter = "all" | NeedPriority

export type NeedStatusFilter = "all" | NeedStatus

export type NeedBranchFilter = "all" | string

export type AsyncStatus = "idle" | "loading" | "success" | "error"

export type NeedsViewModelState = {
  needsStatus: AsyncStatus
  needsError: string | null
  summary: import("@/domain/entities/need/Need").NeedSummary | null
  summaryStatus: AsyncStatus
  searchQuery: string
  categoryFilter: NeedCategoryFilter
  branchFilter: NeedBranchFilter
  priorityFilter: NeedPriorityFilter
  statusFilter: NeedStatusFilter
  dateFrom: string | null
  dateTo: string | null
  filteredNeeds: import("@/domain/entities/need/Need").NeedListItem[]
  branchOptions: Array<{ id: string; name: string }>
  showBranchFilter: boolean
  deleteNeedDialog: { needId: string; needName: string } | null
  rejectNeedDialog: { needId: string; needName: string } | null
  rejectReason: string
  deleteNeedError: string | null
  rejectNeedError: string | null
  isDeletingNeed: boolean
  isRejectingNeed: boolean
  isApprovingNeed: boolean
  isLoading: boolean
  isReady: boolean
}
