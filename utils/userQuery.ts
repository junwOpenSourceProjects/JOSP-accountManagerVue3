export interface UserQueryState {
  page: number
  limit: number
  username: string
  status?: number
}

export interface UserSearchInput {
  username?: string
  status?: number
}

export interface UserPageRequest {
  page: number
  limit: number
  username?: string
  status?: number
}

export const DEFAULT_USER_PAGE_SIZE = 10

export function createUserQueryState(overrides: Partial<UserQueryState> = {}): UserQueryState {
  return {
    page: 1,
    limit: DEFAULT_USER_PAGE_SIZE,
    username: '',
    status: undefined,
    ...overrides
  }
}

function normalizePage(page: number): number {
  return Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1
}

function normalizeLimit(limit: number): number {
  return Number.isFinite(limit) && limit >= 1 ? Math.floor(limit) : DEFAULT_USER_PAGE_SIZE
}

/** 发起新搜索：写入关键词与状态，并始终回到第 1 页（即使当前在第 N 页）。 */
export function applyUserSearch(state: UserQueryState, input: UserSearchInput): UserQueryState {
  return {
    ...state,
    username: input.username ?? '',
    status: input.status,
    page: 1
  }
}

/** 重置搜索条件：清空关键词与状态并回到第 1 页，保留每页条数。 */
export function resetUserSearch(state: UserQueryState): UserQueryState {
  return {
    ...state,
    username: '',
    status: undefined,
    page: 1
  }
}

/** 翻页：保持当前关键词与状态不变，只更新页码。 */
export function goToUserPage(state: UserQueryState, page: number): UserQueryState {
  return {
    ...state,
    page: normalizePage(page)
  }
}

/** 调整每页条数：回到第 1 页，避免停留在超出新数据范围的页码。 */
export function changeUserPageSize(state: UserQueryState, limit: number): UserQueryState {
  return {
    ...state,
    limit: normalizeLimit(limit),
    page: 1
  }
}

/** 组装分页查询参数：关键词去首尾空格，空关键词不传。 */
export function toUserPageRequest(state: UserQueryState): UserPageRequest {
  const keyword = state.username.trim()
  return {
    page: normalizePage(state.page),
    limit: normalizeLimit(state.limit),
    username: keyword || undefined,
    status: state.status
  }
}
