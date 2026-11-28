import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Workbench } from '../dsh/workbench.js'
import { extractObservationCandidates, resolveMineruToken } from '../dsh/mineru.js'

test('MinerU 本机文本抽取恶性肠梗阻核心指标、候选核对入库与重复冲突分流', () => {
  const txt = `2026-11-26
C反应蛋白: 14.0 mg/L
白细胞计数: 6.80 ×10⁹/L
血清钾: 4.02 mmol/L
血清白蛋白: 34.8 g/L`
  const cands = extractObservationCandidates(txt)
  assert.ok(cands.length >= 4)
  assert.ok(cands.some((c) => c.payload.metricCode === 'CRP_LEVEL_MGL' && c.payload.valueNum === 14))
  assert.ok(cands.some((c) => c.payload.metricCode === 'SERUM_POTASSIUM_MMOL' && c.payload.valueNum === 4.02))

  const dir = mkdtempSync(join(tmpdir(), 'mbo-mineru-'))
  const wb = new Workbench({ root: dir })
  try {
    wb.open()
    const imp = wb.mineruImport({ profileKey: 'profile-a', files: [{ name: 'mbo-lab.txt', size: 120 }] })
    assert.equal(imp.ok, true)

    const freshTxt = `2026-11-28\nC反应蛋白: 11.5 mg/L\n血清钾: 4.02 mmol/L`
    const ext = wb.mineruExtractLocal({ batchRowId: imp.batchRowId, name: 'mbo-lab.txt', text: freshTxt })
    assert.equal(ext.candidates.length, 2)
    const ver1 = wb.mineruVerify({ profileKey: 'profile-a', acceptIds: [ext.candidates[0].candidateId] })
    assert.equal(ver1.accepted.length, 1)

    /* 重复同指标同日同值进入冲突分流 */
    const imp2 = wb.mineruImport({ profileKey: 'profile-a', files: [{ name: 'dup.txt', size: 80 }] })
    const ext2 = wb.mineruExtractLocal({ batchRowId: imp2.batchRowId, name: 'dup.txt', text: `2026-11-28\nC反应蛋白: 11.5 mg/L` })
    const ver2 = wb.mineruVerify({ profileKey: 'profile-a', acceptIds: [ext2.candidates[0].candidateId] })
    assert.equal(ver2.conflicts.length, 1)

    const tokenRes = resolveMineruToken({ readFileFn: () => 'file-tok', env: { MINERU_TOKEN: 'env-tok' } })
    assert.equal(tokenRes.source, 'file')
  } finally {
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
