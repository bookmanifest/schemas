import { describe, it, expect } from 'vitest'
import { didSchema, semverSchema, originSchema } from '../zod/validators'

describe('DID Validator', () => {
  it('should validate valid Book Manifest DIDs', () => {
    const valid = [
      'did:web:bookmanifest.org:author:ray-garcia',
      'did:web:bookmanifest.org:book:la-unica-verdad',
      'did:web:bookmanifest.org:manifest:abc1234',
      'did:web:bookmanifest.org:chapter:ch4:1.1.0',
    ]

    valid.forEach(did => {
      expect(() => didSchema.parse(did)).not.toThrow()
    })
  })

  it('should reject invalid DIDs', () => {
    const invalid = [
      'not-a-did',
      'did:web:example.com',
      'did:web:bookmanifest.org:',
      'did:web:bookmanifest.org:invalid type:foo',
    ]

    invalid.forEach(did => {
      expect(() => didSchema.parse(did)).toThrow()
    })
  })
})

describe('Origin Validator', () => {
  it('accepts a lowercase slug of 1 to 40 letters, digits and hyphens', () => {
    const valid = ['juego-cap1', 'widget-launicaverdad', 'campana-navidad', '0', 'a'.repeat(40), 'x-9']

    valid.forEach(origin => {
      expect(() => originSchema.parse(origin)).not.toThrow()
    })
  })

  it('rejects a URL, free text or anything outside the pattern, without repairing it', () => {
    const invalid = [
      '', '-juego', 'Juego-Cap1', 'juego_cap1', 'juego cap1', 'juego/cap1', 'juego.cap1', 'campaña',
      'https://example.com/juego', 'a'.repeat(41),
    ]

    invalid.forEach(origin => {
      expect(() => originSchema.parse(origin)).toThrow()
    })
  })
})

describe('SemVer Validator', () => {
  it('should validate valid semver strings', () => {
    const valid = ['1.0.0', '1.1.0', '2.0.0', '1.0.1']

    valid.forEach(version => {
      expect(() => semverSchema.parse(version)).not.toThrow()
    })
  })

  it('should reject invalid semver strings', () => {
    const invalid = ['1.0', 'v1.0.0', '1.0.0-beta', 'latest']

    invalid.forEach(version => {
      expect(() => semverSchema.parse(version)).toThrow()
    })
  })
})
