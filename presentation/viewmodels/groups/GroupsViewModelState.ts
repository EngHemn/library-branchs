import type { GroupListItem, GroupSummary } from "@/domain/entities/group/Group"
import type { GroupStatus } from "@/domain/entities/group/Group"

export type GroupStatusFilter = "all" | GroupStatus

export type AsyncStatus = "idle" | "loading" | "success" | "error"

export type GroupsViewModelState = {
  groups: GroupListItem[]
  groupsStatus: AsyncStatus
  groupsError: string | null
  summary: GroupSummary | null
  summaryStatus: AsyncStatus
  searchQuery: string
  statusFilter: GroupStatusFilter
  filteredGroups: GroupListItem[]
  deleteGroupDialog: { groupId: string; groupName: string } | null
  deleteGroupError: string | null
  isDeletingGroup: boolean
  isLoading: boolean
  isReady: boolean
}
