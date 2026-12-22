import fs from 'node:fs'

export default function () {
  fs.rmSync('e2e/hasil/screenshots', { recursive: true, force: true })
  fs.mkdirSync('e2e/hasil/screenshots', { recursive: true })
  fs.writeFileSync('e2e/hasil/langkah.jsonl', '')
}
