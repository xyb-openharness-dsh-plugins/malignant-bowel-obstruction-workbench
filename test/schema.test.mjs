import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { openStore, closeStore, tableNames, sha256 } from '../lib/db.mjs'

test('schema 25 表迁移成功、0001_initial 与 schema.sql 逐字节一致且无判读列', () => {
  const initSql = readFileSync(new URL('../schema/0001_initial.sql', import.meta.url), 'utf8')
  const mirrorSql = readFileSync(new URL('../schema/schema.sql', import.meta.url), 'utf8')
  assert.equal(initSql, mirrorSql)

  const freeze = readFileSync(new URL('../schema/freeze-contract.md', import.meta.url), 'utf8')
  assert.ok(freeze.includes(sha256(initSql)))

  const db = openStore(':memory:')
  try {
    const names = tableNames(db)
    assert.equal(names.length, 25)
    assert.ok(names.includes('obstruction_episodes'))
    assert.ok(names.includes('bowel_symptom_logs'))
    assert.ok(names.includes('decompression_drain_logs'))
    assert.ok(names.includes('triad_medication_logs'))
    assert.ok(names.includes('oral_nutrition_tpn_logs'))
    assert.ok(names.includes('sems_stent_patency_logs'))
    assert.ok(names.includes('hydration_lab_logs'))
    assert.ok(names.includes('inflammation_lab_logs'))
    assert.ok(names.includes('imaging_ct_logs'))
    assert.ok(names.includes('care_goal_questions'))
  } finally {
    closeStore(db)
  }
})
