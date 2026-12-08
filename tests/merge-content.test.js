import assert from 'node:assert/strict'
import test from 'node:test'

import { mergeDeep } from '../src/cms/merge-content.js'

test('sparse translation arrays preserve untranslated object fields and array entries', () => {
  const base = {
    services: {
      items: [{
        number: '01',
        title: 'Management Services',
        summary: 'Account guidance',
        points: ['Usage reports', 'Budget alerts'],
      }],
    },
  }
  const sparseTranslation = {
    services: {
      items: [{ points: [null, '預算アラート'] }],
    },
  }

  assert.deepEqual(mergeDeep(base, sparseTranslation), {
    services: {
      items: [{
        number: '01',
        title: 'Management Services',
        summary: 'Account guidance',
        points: ['Usage reports', '預算アラート'],
      }],
    },
  })
})
