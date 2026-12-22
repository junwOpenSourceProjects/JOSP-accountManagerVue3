export interface UserFormLike {
  id?: number
  username: string
  nickname: string
  password?: string
  [key: string]: unknown
}

export function formatUserTime(value?: string | null): string {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
}

export function filterSelectedUsers<T extends { id?: number }>(
  users: T[],
  selection: Record<string, boolean>
): T[] {
  return users.filter((u) => u.id != null && selection[String(u.id)] === true)
}

export function buildUserPayload(
  form: UserFormLike,
  isEdit: boolean
): { payload?: Record<string, unknown>; error?: string } {
  const username = (form.username || '').trim()
  const nickname = (form.nickname || '').trim()
  const password = form.password || ''

  if (!username) return { error: '请输入用户名' }
  if (!nickname) return { error: '请输入昵称' }
  if (!isEdit && !password) return { error: '新增用户时请输入初始密码' }

  const payload: Record<string, unknown> = { ...form, username, nickname }
  if (!password) {
    // 编辑时留空密码表示不修改，避免后端 updateById 将密码覆盖为空字符串
    delete payload.password
  }
  if (!isEdit) {
    delete payload.id
  }
  return { payload }
}
