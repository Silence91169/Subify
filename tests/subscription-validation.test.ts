import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import {
  parseSubscriptionForm,
  parseSubscriptionId,
} from '../src/lib/subscriptions/validation.ts'
import {
  getSafeRedirectPath,
  resolveSiteOrigin,
} from '../src/lib/site-url.ts'

function validForm() {
  const form = new FormData()
  form.set('name', '  Cloud hosting  ')
  form.set('category', 'SaaS')
  form.set('cost', '499.50')
  form.set('billing_cycle', 'monthly')
  form.set('renewal_date', '2027-02-28')
  return form
}

describe('subscription validation', () => {
  test('normalizes valid create input', () => {
    assert.deepEqual(parseSubscriptionForm(validForm()), {
      name: 'Cloud hosting',
      category: 'SaaS',
      cost: 499.5,
      billing_cycle: 'monthly',
      renewal_date: '2027-02-28',
    })
  })

  for (const [field, value] of [
    ['name', ''],
    ['category', 'Untrusted'],
    ['cost', '10abc'],
    ['cost', '-1'],
    ['cost', 'Infinity'],
    ['billing_cycle', 'weekly'],
    ['renewal_date', '2027-02-30'],
  ]) {
    test(`rejects invalid ${field}: ${value}`, () => {
      const form = validForm()
      form.set(field, value)
      assert.throws(() => parseSubscriptionForm(form))
    })
  }

  test('requires a valid status on update', () => {
    const form = validForm()
    form.set('status', 'paused')
    assert.throws(() => parseSubscriptionForm(form, true))
    form.set('status', 'cancelled')
    assert.equal(parseSubscriptionForm(form, true).status, 'cancelled')
  })

  test('requires UUID subscription identifiers', () => {
    const id = 'da94285f-2cac-4af3-bf87-34c86621b946'
    assert.equal(parseSubscriptionId(id), id)
    assert.throws(() => parseSubscriptionId('anything'))
  })
})

describe('redirect origin validation', () => {
  test('uses the configured site origin', () => {
    assert.equal(
      resolveSiteOrigin({ siteUrl: 'https://subify.example/path' }),
      'https://subify.example',
    )
  })

  test("uses Vercel's trusted deployment hostname", () => {
    assert.equal(
      resolveSiteOrigin({ vercelUrl: 'subify.vercel.app' }),
      'https://subify.vercel.app',
    )
  })

  test('rejects unconfigured production origins and unsafe protocols', () => {
    assert.throws(() => resolveSiteOrigin({ requestUrl: 'https://attacker.test' }))
    assert.throws(() => resolveSiteOrigin({ siteUrl: 'javascript:alert(1)' }))
  })

  test('accepts only internal callback paths', () => {
    assert.equal(getSafeRedirectPath('/dashboard/settings'), '/dashboard/settings')
    assert.equal(getSafeRedirectPath('https://attacker.test'), '/dashboard')
    assert.equal(getSafeRedirectPath('//attacker.test'), '/dashboard')
    assert.equal(getSafeRedirectPath('/\\attacker.test'), '/dashboard')
  })
})
