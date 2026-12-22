export interface User {
  id?: number
  username: string
  password?: string
  nickname: string
  email?: string
  phone?: string
  avatar?: string
  gender?: number
  status?: number
  deptId?: number
  createTime?: string
}

export interface PageResult<T> {
  code: number
  message: string
  data: {
    records: T[]
    total: number
    size: number
    current: number
    pages: number
  }
}

const useApi = () => {
  const config = useRuntimeConfig()
  const baseURL = (config.public.baseURL || '/api').replace(/\/+$/, '')

  const request = async <T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    url: string,
    data?: unknown,
    params?: Record<string, unknown>
  ): Promise<T> => {
    const token = import.meta.client ? localStorage.getItem('token') : null

    const headers: Record<string, string> = {
      ...(data !== undefined ? { 'Content-Type': 'application/json;charset=UTF-8' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }

    const query = new URLSearchParams()
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== '') query.set(k, String(v))
      }
    }
    const qs = query.toString()

    const response = await fetch(`${baseURL}${url}${qs ? `?${qs}` : ''}`, {
      method,
      headers,
      body: data !== undefined && method !== 'GET' ? JSON.stringify(data) : undefined
    })

    const text = await response.text()
    let result: { code?: number; message?: string; msg?: string } & Record<string, unknown>
    try {
      result = text ? JSON.parse(text) : {}
    } catch {
      throw new Error(`服务响应格式错误 (HTTP ${response.status})`)
    }

    if (!response.ok) {
      throw new Error(result.message || result.msg || `请求失败 (HTTP ${response.status})`)
    }
    if (result.code === 200 || result.code === 0) {
      return result as T
    }
    throw new Error(result.message || result.msg || '请求失败')
  }

  return {
    get: <T>(url: string, params?: Record<string, unknown>) => request<T>('GET', url, undefined, params),
    post: <T>(url: string, data?: unknown) => request<T>('POST', url, data),
    put: <T>(url: string, data?: unknown) => request<T>('PUT', url, data),
    del: <T>(url: string, data?: unknown) => request<T>('DELETE', url, data)
  }
}

// 分页查询用户（baseURL 已包含 /api 前缀，这里不再重复拼接）
export const getUserPage = (page: number, limit: number, username?: string, status?: number) => {
  return useApi().get<PageResult<User>>('/user/page', { page, limit, username, status })
}

// 根据ID查询用户
export const getUserById = (id: number) => {
  return useApi().get<{ code: number; message: string; data: User }>(`/user/${id}`)
}

// 新增用户
export const addUser = (data: User) => {
  return useApi().post<{ code: number; message: string }>('/user', data)
}

// 更新用户
export const updateUser = (data: User) => {
  return useApi().put<{ code: number; message: string }>('/user', data)
}

// 删除用户
export const deleteUser = (id: number) => {
  return useApi().del<{ code: number; message: string }>(`/user/${id}`)
}

// 批量删除用户
export const batchDeleteUser = (ids: number[]) => {
  return useApi().del<{ code: number; message: string }>('/user/batch', ids)
}
