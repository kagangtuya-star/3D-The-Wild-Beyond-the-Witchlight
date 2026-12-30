import { readFileSync } from 'node:fs'

function readReport(path) {
  const data = JSON.parse(readFileSync(path, 'utf8'))
  if (!Object.hasOwn(data, 'errors')) {
    console.error(`${path}: 未记录 errors，不能据此认定零错误。`)
  } else if (!Array.isArray(data.errors) || data.errors.length) {
    throw Error(`${path}: 错误记录非空或格式异常`)
  }
  const rows = data.metrics ?? data.readings ?? data
  if (!rows || typeof rows !== 'object' || Array.isArray(rows)) throw Error(`${path}: 无效报告`)
  return new Map(Object.entries(rows).filter(([key]) => key !== 'errors'))
}

function sample(rows, key, minRange) {
  const row = rows.get(key)
  if (!row) throw Error(`镜头不存在: ${key}`)
  for (const field of ['calls', 'triangles']) {
    if (!Number.isSafeInteger(row[field]) || row[field] <= 0) throw Error(`${key}: 无效 ${field}`)
  }
  if (minRange !== undefined && !Object.hasOwn(row, 'range')) {
    throw Error(`${key}: 指定了 --min-range，但样本缺少 range`)
  }
  if (Object.hasOwn(row, 'range') && (!Number.isFinite(row.range) || row.range <= (minRange ?? 0))) {
    throw Error(`${key}: 像素范围异常，先检查画面`)
  }
  return row
}

function delta(a, b) {
  const change = 100 * (b - a) / a
  return `${a} → ${b} (${change > 0 ? '+' : ''}${change.toFixed(1)}%)`
}

function compare(args) {
  let minRange
  if (args[0] === '--min-range') {
    const value = args[1]
    minRange = Number(value)
    if (!value?.trim() || !Number.isFinite(minRange) || minRange < 0) {
      throw Error('--min-range 需要非负数')
    }
    args = args.slice(2)
  }
  let [left, right, ...pairs] = args
  if (!left || !right) throw Error('用法: node compare-metrics.mjs [--min-range 下限] 旧报告 新报告 [旧镜头=新镜头 ...]')
  const before = readReport(left)
  const after = readReport(right)
  if (!pairs.length) {
    if (before.size !== after.size || [...before.keys()].some(key => !after.has(key))) {
      throw Error('镜头集合不同，请用 旧镜头=新镜头 明确配对')
    }
    pairs = [...before.keys()]
  }
  if (!pairs.length) throw Error('没有可比镜头')
  const lines = pairs.map(pair => {
    const [a, b = a, extra] = pair.split('=')
    if (!a || !b || extra !== undefined) throw Error(`无效镜头配对: ${pair}`)
    const l = sample(before, a, minRange)
    const r = sample(after, b, minRange)
    if (l.gpu && r.gpu && l.gpu !== r.gpu) console.error(`${pair}: 渲染设备不同`)
    return [pair, delta(l.calls, r.calls), delta(l.triangles, r.triangles)].join('\t')
  })
  console.log(['镜头\t绘制次数\t三角面', ...lines].join('\n'))
}

try {
  compare(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
