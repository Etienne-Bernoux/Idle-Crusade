import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wearStage } from './wear.js'

test('wear starts at 75 %, 50 % and 25 % of remaining HP', () => {
  const cases = [[1, 0], [0.76, 0], [0.75, 1], [0.51, 1], [0.5, 2], [0.26, 2], [0.25, 3], [0, 3]]
  for (const [ratio, stage] of cases) assert.equal(wearStage(ratio), stage, String(ratio))
})
