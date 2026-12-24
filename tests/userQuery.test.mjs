import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_USER_PAGE_SIZE,
  applyUserSearch,
  changeUserPageSize,
  createUserQueryState,
  goToUserPage,
  resetUserSearch,
  toUserPageRequest
} from '../utils/userQuery.ts'

test('createUserQueryState starts from page 1 with default page size', () => {
  assert.deepEqual(createUserQueryState(), {
    page: 1,
    limit: DEFAULT_USER_PAGE_SIZE,
    username: '',
    status: undefined
  })
})

test('regression: starting a new search from page N resets to page 1', () => {
  const onPage4 = { page: 4, limit: 20, username: 'alice', status: 1 }

  const next = applyUserSearch(onPage4, { username: 'bob', status: 0 })

  assert.equal(next.page, 1)
  assert.equal(next.username, 'bob')
  assert.equal(next.status, 0)
  assert.equal(next.limit, 20)
})

test('changing pages keeps the current keyword and status filter', () => {
  const searched = { page: 1, limit: 10, username: 'alice', status: 1 }

  const onPage3 = goToUserPage(searched, 3)

  assert.deepEqual(onPage3, { page: 3, limit: 10, username: 'alice', status: 1 })

  const backToPage2 = goToUserPage(onPage3, 2)
  assert.equal(backToPage2.page, 2)
  assert.equal(backToPage2.username, 'alice')
  assert.equal(backToPage2.status, 1)
})

test('goToUserPage normalizes invalid page numbers to 1', () => {
  const state = { page: 3, limit: 10, username: 'alice', status: 1 }

  assert.equal(goToUserPage(state, 0).page, 1)
  assert.equal(goToUserPage(state, -2).page, 1)
  assert.equal(goToUserPage(state, Number.NaN).page, 1)
  assert.equal(goToUserPage(state, 2.9).page, 2)
})

test('resetting search clears keyword and status, returns to page 1 and keeps page size', () => {
  const state = { page: 5, limit: 50, username: 'alice', status: 1 }

  const reset = resetUserSearch(state)

  assert.deepEqual(reset, { page: 1, limit: 50, username: '', status: undefined })
})

test('changing page size resets to page 1 and keeps filters', () => {
  const state = { page: 4, limit: 10, username: 'alice', status: 1 }

  const next = changeUserPageSize(state, 50)

  assert.deepEqual(next, { page: 1, limit: 50, username: 'alice', status: 1 })
  assert.equal(changeUserPageSize(state, 0).limit, DEFAULT_USER_PAGE_SIZE)
})

test('toUserPageRequest trims keyword, omits blank keyword and keeps status 0', () => {
  assert.deepEqual(
    toUserPageRequest({ page: 2, limit: 20, username: '  alice  ', status: 0 }),
    { page: 2, limit: 20, username: 'alice', status: 0 }
  )
  assert.deepEqual(
    toUserPageRequest({ page: 1, limit: 10, username: '   ', status: undefined }),
    { page: 1, limit: 10, username: undefined, status: undefined }
  )
})

test('query helpers are pure and do not mutate the input state', () => {
  const state = { page: 3, limit: 10, username: 'alice', status: 1 }
  const snapshot = { ...state }

  applyUserSearch(state, { username: 'bob', status: 0 })
  resetUserSearch(state)
  goToUserPage(state, 1)
  changeUserPageSize(state, 20)

  assert.deepEqual(state, snapshot)
})
