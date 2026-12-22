import test from 'node:test'
import assert from 'node:assert/strict'
import { formatUserTime, filterSelectedUsers, buildUserPayload } from '../utils/userHelpers.ts'

test('formatUserTime formats ISO datetime and handles empty values', () => {
  assert.equal(formatUserTime('2026-12-23T03:20:22'), '2026-12-23 03:20:22')
  assert.equal(formatUserTime('2026-12-23T03:20:22.123456'), '2026-12-23 03:20:22')
  assert.equal(formatUserTime(''), '-')
  assert.equal(formatUserTime(null), '-')
})

test('filterSelectedUsers matches TanStack rowSelection keys by user id', () => {
  const users = [{ id: 1, name: 'a' }, { id: 2, name: 'b' }, { id: 3, name: 'c' }]
  assert.deepEqual(filterSelectedUsers(users, { '1': true, '3': true, '2': false }), [
    { id: 1, name: 'a' },
    { id: 3, name: 'c' }
  ])
  assert.deepEqual(filterSelectedUsers(users, {}), [])
})

test('buildUserPayload validates create/edit and omits empty edit password', () => {
  assert.ok(buildUserPayload({ username: '  ', nickname: 'n', password: 'p' }, false).error)
  assert.ok(buildUserPayload({ username: 'u', nickname: 'n', password: '' }, false).error)

  const created = buildUserPayload({ username: ' u ', nickname: ' n ', password: 'secret', id: 99 }, false)
  assert.equal(created.error, undefined)
  assert.equal(created.payload.username, 'u')
  assert.equal(created.payload.nickname, 'n')
  assert.equal(created.payload.password, 'secret')
  assert.equal('id' in created.payload, false)

  const edited = buildUserPayload({ id: 5, username: 'u', nickname: 'n2', password: '' }, true)
  assert.equal(edited.error, undefined)
  assert.equal(edited.payload.id, 5)
  assert.equal('password' in edited.payload, false)
})
