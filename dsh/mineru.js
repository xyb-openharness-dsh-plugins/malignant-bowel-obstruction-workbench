/**
 * MinerU 六部件（恶性肠梗阻 · 小通宝 MboPal 版）：
 * 导入 → 队列 → 解析 → 候选（in_use=0）→ 人工核对入库 → 重复冲突分流。
 * Token 解析严格遵守「密钥文件先于环境变量」优先级；不落数据库、不进日志。
 */
import { readFileSync as readFileSyncFn, writeFileSync as writeFileSyncFn, mkdirSync, chmodSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { readZip } from '../lib/zip.js'

export const MINERU_TOKEN_URL = 'https://mineru.net/apiManage/token'
export const SECRETS_FILE = '.secrets/mineru-token'

export function defaultTokenFile() {
  return join(homedir(), '.malignant-bowel-obstruction-workbench', 'mineru-token')
}

export function resolveToken({ readFileFn, env, tokenFile } = {}) {
  return resolveMineruToken({ readFileFn, env, tokenFile })
}

export function resolveMineruToken({ readFileFn, env, tokenFile } = {}) {
  const read = readFileFn || ((p) => { try { return readFileSyncFn(p, 'utf8') } catch { return null } })
  const secretFile = tokenFile || defaultTokenFile()
  const fromFile = read(secretFile)
  if (fromFile && typeof fromFile === 'string' && fromFile.trim()) return { source: 'file', token: fromFile.trim() }
  const fromEnv = env?.MINERU_TOKEN ?? process.env.MINERU_TOKEN
  if (fromEnv && String(fromEnv).trim()) return { source: 'env', token: String(fromEnv).trim() }
  return null
}

export function saveMineruToken(token, { writeFileFn, tokenFile } = {}) {
  const t = String(token || '').trim()
  if (!t) return { saved: false, reason: 'empty-token' }
  if (t.length > 4096) return { saved: false, reason: 'token-too-long' }
  const file = tokenFile || defaultTokenFile()
  const write = writeFileFn || ((p, s) => {
    mkdirSync(join(file, '..'), { recursive: true })
    writeFileSyncFn(p, s, 'utf8')
    try { chmodSync(p, 0o600) } catch { /* 权限收紧失败不阻塞 */ }
    return true
  })
  write(file, t)
  return { saved: true, path: file }
}

export function importFiles(files, { maxBytes = 50 * 1024 * 1024 } = {}) {
  const supported = ['.txt', '.md', '.csv', '.pdf', '.png', '.jpg', '.jpeg', '.webp', '.docx', '.xlsx']
  const accepted = []
  const rejected = []
  for (const f of files || []) {
    const name = String(f?.name || '')
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase()
    if (!supported.includes(ext)) rejected.push({ name, reason: 'unsupported-type' })
    else if ((f?.size ?? 0) > maxBytes) rejected.push({ name, reason: 'too-large' })
    else accepted.push({ name, ext, size: f?.size ?? null, localOnly: ['.txt', '.md', '.csv'].includes(ext) })
  }
  return { batchId: 'batch-' + Date.now().toString(36), accepted, rejected }
}

export function enqueue(batch) {
  const jobs = (batch?.accepted || []).map((f, i) => ({
    jobId: `${batch.batchId}-${i}`,
    file: f.name,
    channel: f.localOnly ? 'local' : 'mineru-cloud',
    status: f.localOnly ? 'ready' : 'queued',
  }))
  return { batchId: batch?.batchId ?? null, jobs }
}

export function parseJob(job, { token } = {}) {
  if (job.channel === 'mineru-cloud' && !token) {
    return { ...job, status: 'needsSetup', reason: 'MINERU_TOKEN 未配置（设置页填 Token 后启用云解析）', tokenUrl: MINERU_TOKEN_URL }
  }
  return { ...job, status: job.status === 'ready' || token ? 'parsing' : job.status }
}

const NUM = /^[<>≥≤+-]?\s*\d+(?:\.\d+)?$/

export const METRIC_DICT = [
  { code: 'BOWEL_TRANSIT_FLATUS_GRADE', names: ['排气排便通过状态分级', '排气排便分级', 'BOWEL_TRANSIT_FLATUS_GRADE'] },
  { code: 'VOMITING_DISTENSION_GRADE', names: ['呕吐腹胀负荷分级', '呕吐腹胀分级', 'VOMITING_DISTENSION_GRADE'] },
  { code: 'VOMITING_DAILY_COUNT', names: ['每日呕吐次数', '呕吐次数', 'VOMITING_DAILY_COUNT'] },
  { code: 'ABDOMINAL_GIRTH_CM', names: ['脐周腹围', '腹围', 'ABDOMINAL_GIRTH_CM'] },
  { code: 'NG_PEG_DRAINAGE_ML', names: ['胃肠减压引流量', '胃管引流量', 'NG/PEG引流量', '引流量', 'NG_PEG_DRAINAGE_ML'] },
  { code: 'STOMA_OUTPUT_ML', names: ['造口排泄量', 'STOMA_OUTPUT_ML'] },
  { code: 'DRAINAGE_TUBE_PATENCY_RATE', names: ['管路通畅核对率', 'DRAINAGE_TUBE_PATENCY_RATE'] },
  { code: 'OCTREOTIDE_ADHERENCE_PCT', names: ['奥曲肽执行率', 'OCTREOTIDE_ADHERENCE_PCT'] },
  { code: 'ANTIEMETIC_STEROID_ADHERENCE_PCT', names: ['止吐激素打卡率', 'ANTIEMETIC_STEROID_ADHERENCE_PCT'] },
  { code: 'RESCUE_MED_DAILY_COUNT', names: ['临时解救用药次数', 'RESCUE_MED_DAILY_COUNT'] },
  { code: 'ORAL_DIET_STEP_GRADE', names: ['经口进食阶梯分级', '进食耐受阶梯', 'ORAL_DIET_STEP_GRADE'] },
  { code: 'ORAL_FLUID_INTAKE_ML', names: ['经口饮液量', 'ORAL_FLUID_INTAKE_ML'] },
  { code: 'TPN_INFUSION_VOLUME_ML', names: ['家庭肠外营养量', 'TPN输注量', 'TPN_INFUSION_VOLUME_ML'] },
  { code: 'BODY_WEIGHT_KG', names: ['体重', 'BODY_WEIGHT_KG'] },
  { code: 'ABDOMINAL_PAIN_NRS', names: ['腹痛NRS', '腹痛评分', 'ABDOMINAL_PAIN_NRS'] },
  { code: 'NAUSEA_INTENSITY_NRS', names: ['恶心NRS', 'NAUSEA_INTENSITY_NRS'] },
  { code: 'COLIC_EPISODES_DAILY', names: ['阵发性肠绞痛次数', 'COLIC_EPISODES_DAILY'] },
  { code: 'URINE_OUTPUT_24H_ML', names: ['24小时尿量', '尿量', 'URINE_OUTPUT_24H_ML'] },
  { code: 'SERUM_POTASSIUM_MMOL', names: ['血清钾', '血钾', 'SERUM_POTASSIUM_MMOL'] },
  { code: 'SERUM_SODIUM_MMOL', names: ['血清钠', '血钠', 'SERUM_SODIUM_MMOL'] },
  { code: 'SERUM_ALBUMIN_GL', names: ['血清白蛋白', '白蛋白', 'ALB', 'SERUM_ALBUMIN_GL'] },
  { code: 'CRP_LEVEL_MGL', names: ['C反应蛋白', 'C-反应蛋白', 'CRP', 'CRP_LEVEL_MGL'] },
  { code: 'WBC_COUNT_10E9', names: ['白细胞计数', '白细胞', 'WBC', 'WBC_COUNT_10E9'] },
  { code: 'PCT_LEVEL_NGML', names: ['降钙素原', 'PCT', 'PCT_LEVEL_NGML'] },
  { code: 'SEMS_STOOL_PASSAGE_DAYS', names: ['支架顺畅排便天数', 'SEMS_STOOL_PASSAGE_DAYS'] },
  { code: 'CT_BOWEL_DILATION_MM', names: ['最大肠管扩张径', '肠管扩张径', 'CT_BOWEL_DILATION_MM'] },
  { code: 'EPISODE_FREE_DAYS_MONTH', names: ['无发作天数', 'EPISODE_FREE_DAYS_MONTH'] },
]

export function parseLocalText(text, { dateHint } = {}) {
  const out = []
  let currentDate = dateHint ?? null
  const lines = String(text || '').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const dm = line.match(/(\d{4}[-/年]\d{1,2}[-/月]\d{1,2})/)
    if (dm) {
      const parts = dm[1].replace(/年|月|\//g, '-').replace(/日/g, '').split('-')
      currentDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
    }
    for (const entry of METRIC_DICT) {
      let matchedLine = false
      for (const name of entry.names) {
        const re = new RegExp('(?:^|\\s|｜|\\|)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[:：\\s]\\s*([<>≥≤+-]?\\s*\\d+(?:\\.\\d+)?)\\s*([a-zA-Z/\\u4e00-\\u9fa5%·°⁹²μ℃]+)?', 'i')
        const m = line.match(re)
        if (m && NUM.test(m[1])) {
          out.push({
            code: entry.code,
            matchedName: name,
            date: currentDate,
            valueText: m[1].trim(),
            unit: (m[2] || '').trim() || null,
            kind: 'metric',
          })
          matchedLine = true
          break
        }
      }
      if (matchedLine) break
    }
  }
  return out
}

export function extractObservationCandidates(text, dateHint = null) {
  return parseLocalText(text, { dateHint }).map((c) => {
    const num = Number(c.valueText.replace(/[<>≥≤\s]/g, ''))
    return {
      sourceLocator: `line:${c.matchedName}`,
      confidence: 0.9,
      payload: {
        metricCode: c.code,
        valueNum: num,
        valueRaw: c.valueText,
        comparator: /[<>≥≤]/.test(c.valueText) ? (c.valueText.includes('<') ? '<' : '>') : '=',
        unitRaw: c.unit,
        occurredAt: c.date ?? dateHint ?? null,
        sourceText: `${c.matchedName} ${c.valueText}${c.unit ? ' ' + c.unit : ''}`,
      },
    }
  }).filter((c) => Number.isFinite(c.payload.valueNum))
}

export function toCandidates(parsed) {
  return (parsed || []).map((c) => ({ ...c, inUse: 0 }))
}

export function describeMineruFailure(error) {
  const status = error?.status ?? error?.httpStatus ?? null
  if (status === 401 || status === 403) return { kind: 'AUTH', message: `Token 无效或已过期，请前往 ${MINERU_TOKEN_URL} 重新获取` }
  if (status === 429) return { kind: 'QUOTA', message: 'MinerU 配额受限，请稍后重试或更换 Token' }
  return { kind: 'NETWORK', message: String(error?.message || error || '云解析失败') }
}

export async function extractWithMineru(bytes, ext, { token, fetchImpl = globalThis.fetch } = {}) {
  if (!token) {
    const err = new Error(`缺少 MinerU Token，请先前往 ${MINERU_TOKEN_URL} 申请并在设置页保存`)
    err.kind = 'NO_TOKEN'
    throw err
  }
  if (typeof fetchImpl !== 'function') throw new Error('当前运行时缺少 fetch 实现')
  if (ext === '.zip') {
    const zip = readZip(bytes)
    const mdName = zip.names.find((n) => n.endsWith('.md'))
    if (mdName) return { markdown: zip.text(mdName) }
  }
  const err = new Error('当前为离线/本机环境，未发起外部云上传；请确认网络与 Token 后在客户端触发解析')
  err.kind = 'OFFLINE'
  throw err
}
