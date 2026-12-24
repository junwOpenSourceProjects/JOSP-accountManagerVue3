<template>
  <div class="user-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="font-display">用户管理</h1>
      <p class="text-muted">管理系统用户账户</p>
    </div>

    <!-- 搜索栏 -->
    <div class="card search-card">
      <div class="search-form">
        <div class="search-item">
          <label class="search-label" for="search-username">用户名</label>
          <UInput
            id="search-username"
            v-model="queryParams.username"
            placeholder="请输入用户名"
            class="search-input"
            @keyup.enter="handleSearch"
          />
        </div>
        <div class="search-item">
          <label class="search-label">状态</label>
          <USelect
            v-model="queryParams.status"
            :items="statusOptions"
            placeholder="请选择状态"
            class="search-input"
            data-testid="status-filter"
          />
        </div>
        <div class="search-actions">
          <UButton color="primary" data-testid="search-btn" @click="handleSearch">查询</UButton>
          <UButton variant="soft" color="neutral" data-testid="reset-btn" @click="handleReset">重置</UButton>
        </div>
      </div>
    </div>

    <!-- 操作栏 -->
    <div class="actions-bar">
      <UButton color="primary" icon="i-lucide-plus" data-testid="add-btn" @click="handleAdd">
        新增
      </UButton>
      <UButton
        color="error"
        icon="i-lucide-trash-2"
        data-testid="batch-delete-btn"
        :disabled="selectedRows.length === 0"
        @click="handleBatchDelete"
      >
        批量删除{{ selectedRows.length ? ` (${selectedRows.length})` : '' }}
      </UButton>
    </div>

    <!-- 数据表格 -->
    <div class="card table-card">
      <UTable
        v-model:row-selection="rowSelection"
        :data="tableData"
        :columns="columns"
        :loading="loading"
        :get-row-id="getRowId"
        class="user-table"
      >
        <template #gender-cell="{ row }">
          <UBadge
            :color="row.original.gender === 1 ? 'primary' : row.original.gender === 2 ? 'error' : 'neutral'"
            variant="subtle"
          >
            {{ row.original.gender === 1 ? '男' : row.original.gender === 2 ? '女' : '未知' }}
          </UBadge>
        </template>

        <template #status-cell="{ row }">
          <UBadge :color="row.original.status === 1 ? 'success' : 'error'" variant="subtle">
            {{ row.original.status === 1 ? '启用' : '禁用' }}
          </UBadge>
        </template>

        <template #createTime-cell="{ row }">
          {{ formatUserTime(row.original.createTime) }}
        </template>

        <template #actions-cell="{ row }">
          <div class="action-buttons">
            <UButton
              variant="ghost"
              size="sm"
              icon="i-lucide-pencil"
              :data-testid="`edit-btn-${row.original.id}`"
              @click.stop="handleEdit(row.original)"
            >
              编辑
            </UButton>
            <UButton
              variant="ghost"
              size="sm"
              color="error"
              icon="i-lucide-trash-2"
              :data-testid="`delete-btn-${row.original.id}`"
              @click.stop="handleDelete(row.original)"
            >
              删除
            </UButton>
          </div>
        </template>
      </UTable>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <USelect
          v-model="queryParams.limit"
          :items="pageSizeOptions"
          class="page-size-select"
          aria-label="每页条数"
          @update:model-value="handleLimitChange"
        />
        <UPagination
          v-model:page="queryParams.page"
          :items-per-page="queryParams.limit"
          :total="total"
          @update:page="handlePageChange"
        />
      </div>
    </div>

    <!-- 新增/编辑对话框：Nuxt UI v4 表单内容放在 #body，默认插槽仅用于触发器 -->
    <UModal v-model:open="dialogVisible" :title="dialogTitle" :ui="{ content: 'sm:max-w-2xl' }">
      <template #body>
        <div class="form-grid">
          <div class="form-item">
            <label class="form-label" for="form-username">用户名 <span class="required">*</span></label>
            <UInput
              id="form-username"
              v-model="form.username"
              placeholder="请输入用户名"
              :disabled="!!form.id"
            />
          </div>
          <div class="form-item">
            <label class="form-label" for="form-nickname">昵称 <span class="required">*</span></label>
            <UInput id="form-nickname" v-model="form.nickname" placeholder="请输入昵称" />
          </div>
          <div class="form-item">
            <label class="form-label" for="form-password">
              密码 <span v-if="!form.id" class="required">*</span>
            </label>
            <UInput
              id="form-password"
              v-model="form.password"
              type="password"
              :placeholder="form.id ? '留空则不修改密码' : '请输入初始密码'"
            />
          </div>
          <div class="form-item">
            <label class="form-label" for="form-email">邮箱</label>
            <UInput id="form-email" v-model="form.email" placeholder="请输入邮箱" />
          </div>
          <div class="form-item">
            <label class="form-label" for="form-phone">手机号</label>
            <UInput id="form-phone" v-model="form.phone" placeholder="请输入手机号" />
          </div>
          <div class="form-item">
            <span class="form-label">性别</span>
            <URadioGroup v-model="form.gender" :items="genderOptions" />
          </div>
          <div class="form-item">
            <span class="form-label">状态</span>
            <URadioGroup v-model="form.status" :items="statusRadioOptions" />
          </div>
        </div>
      </template>

      <template #footer>
        <div class="dialog-footer">
          <UButton variant="soft" color="neutral" data-testid="form-cancel-btn" @click="dialogVisible = false">取消</UButton>
          <UButton color="primary" data-testid="form-submit-btn" @click="handleSubmit">确定</UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import { h, ref, reactive, computed, onMounted, resolveComponent } from 'vue'
import type { User } from '~/composables/useUserApi'
import type { ColumnDef } from '@tanstack/vue-table'
import {
  applyUserSearch,
  changeUserPageSize,
  createUserQueryState,
  goToUserPage,
  resetUserSearch,
  toUserPageRequest,
  type UserQueryState
} from '~/utils/userQuery'

definePageMeta({
  layout: 'default'
})

const UCheckbox = resolveComponent('UCheckbox')
const toast = useToast()
const { confirm } = useConfirm()

// 状态
const loading = ref(false)
const tableData = ref<User[]>([])
const total = ref(0)
const rowSelection = ref<Record<string, boolean>>({})
const selectedRows = computed(() => filterSelectedUsers(tableData.value, rowSelection.value))
const dialogVisible = ref(false)
const dialogTitle = ref('')

// 查询参数
const queryParams = reactive<UserQueryState>(createUserQueryState())

// 表单
const form = reactive<User>({
  id: undefined,
  username: '',
  password: '',
  nickname: '',
  email: '',
  phone: '',
  gender: 0,
  status: 1
})

// 选项
const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 }
]

const statusRadioOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 }
]

const genderOptions = [
  { label: '男', value: 1 },
  { label: '女', value: 2 },
  { label: '未知', value: 0 }
]

const pageSizeOptions = [
  { label: '10 条/页', value: 10 },
  { label: '20 条/页', value: 20 },
  { label: '50 条/页', value: 50 },
  { label: '100 条/页', value: 100 }
]

// TanStack Table 列定义：每列必须有 id 或 accessorKey，header 为字符串
const columns: ColumnDef<User>[] = [
  {
    id: 'select',
    enableSorting: false,
    header: ({ table }) => h(UCheckbox, {
      modelValue: table.getIsAllPageRowsSelected(),
      indeterminate: table.getIsSomePageRowsSelected(),
      'onUpdate:modelValue': (value: boolean | 'indeterminate') => table.toggleAllPageRowsSelected(!!value),
      'aria-label': '全选本页'
    }),
    cell: ({ row }) => h(UCheckbox, {
      modelValue: row.getIsSelected(),
      'onUpdate:modelValue': (value: boolean | 'indeterminate') => row.toggleSelected(!!value),
      'aria-label': '选择该行'
    })
  },
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'username', header: '用户名' },
  { accessorKey: 'nickname', header: '昵称' },
  { accessorKey: 'email', header: '邮箱' },
  { accessorKey: 'phone', header: '手机号' },
  { accessorKey: 'gender', header: '性别' },
  { accessorKey: 'status', header: '状态' },
  { accessorKey: 'createTime', header: '创建时间' },
  { id: 'actions', header: '操作' }
]

const getRowId = (row: User) => String(row.id)

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : String(error))

// 查询
const handleQuery = async () => {
  loading.value = true
  try {
    const { page, limit, username, status } = toUserPageRequest(queryParams)
    const res = await getUserPage(page, limit, username, status)
    tableData.value = res.data?.records ?? []
    total.value = res.data?.total ?? 0
    rowSelection.value = {}
  } catch (error) {
    tableData.value = []
    total.value = 0
    toast.add({ title: '查询失败', description: errorMessage(error), color: 'error' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  Object.assign(queryParams, applyUserSearch(queryParams, {
    username: queryParams.username,
    status: queryParams.status
  }))
  handleQuery()
}

const handlePageChange = (page?: number) => {
  Object.assign(queryParams, goToUserPage(queryParams, page ?? queryParams.page))
  handleQuery()
}

const handleLimitChange = (limit?: number) => {
  Object.assign(queryParams, changeUserPageSize(queryParams, limit ?? queryParams.limit))
  handleQuery()
}

// 重置
const handleReset = () => {
  Object.assign(queryParams, resetUserSearch(queryParams))
  handleQuery()
}

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增用户'
  Object.assign(form, {
    id: undefined,
    username: '',
    password: '',
    nickname: '',
    email: '',
    phone: '',
    gender: 0,
    status: 1
  })
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: User) => {
  dialogTitle.value = '编辑用户'
  Object.assign(form, {
    id: row.id,
    username: row.username,
    password: '',
    nickname: row.nickname,
    email: row.email,
    phone: row.phone,
    gender: row.gender ?? 0,
    status: row.status ?? 1
  })
  dialogVisible.value = true
}

// 提交
const handleSubmit = async () => {
  const isEdit = !!form.id
  const { payload, error } = buildUserPayload(form as unknown as Record<string, unknown> & { username: string; nickname: string }, isEdit)
  if (error || !payload) {
    toast.add({ title: error || '表单校验失败', color: 'warning' })
    return
  }
  try {
    if (isEdit) {
      await updateUser(payload as unknown as User)
      toast.add({ title: '更新成功', color: 'success' })
    } else {
      await addUser(payload as unknown as User)
      toast.add({ title: '新增成功', color: 'success' })
    }
    dialogVisible.value = false
    handleQuery()
  } catch (err) {
    toast.add({ title: '操作失败', description: errorMessage(err), color: 'error' })
  }
}

// 删除
const handleDelete = async (row: User) => {
  try {
    await confirm('确定要删除该用户吗？', '删除确认')
    await deleteUser(row.id!)
    toast.add({ title: '删除成功', color: 'success' })
    handleQuery()
  } catch (err) {
    if (err instanceof Error && err.message === 'cancel') return
    toast.add({ title: '删除失败', description: errorMessage(err), color: 'error' })
  }
}

// 批量删除
const handleBatchDelete = async () => {
  try {
    const ids = selectedRows.value.map(item => item.id!)
    if (!ids.length) return
    await confirm(`确定要删除选中的 ${ids.length} 个用户吗？`, '批量删除确认')
    await batchDeleteUser(ids)
    toast.add({ title: '批量删除成功', color: 'success' })
    handleQuery()
  } catch (err) {
    if (err instanceof Error && err.message === 'cancel') return
    toast.add({ title: '批量删除失败', description: errorMessage(err), color: 'error' })
  }
}

onMounted(() => {
  handleQuery()
})
</script>

<style scoped>
.user-page {
  padding-bottom: 64px;
}

.page-header {
  margin-bottom: 32px;
}

.page-header h1 {
  font-size: 32px;
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: 8px;
}

.search-card {
  margin-bottom: 24px;
  border-radius: 20px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: flex-end;
}

.search-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 200px;
}

.search-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text-secondary);
}

.search-input {
  width: 100%;
}

.search-actions {
  display: flex;
  gap: 12px;
}

.actions-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.table-card {
  border-radius: 20px;
  overflow-x: auto;
}

.user-table {
  border-radius: 20px;
}

.action-buttons {
  display: flex;
  gap: 4px;
}

.pagination-wrapper {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 24px 0 8px;
}

.page-size-select {
  width: 120px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px 24px;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text-secondary);
}

.required {
  color: #dc2626;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  width: 100%;
}

@media (max-width: 768px) {
  .search-form {
    flex-direction: column;
    align-items: stretch;
  }

  .search-item {
    width: 100%;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
