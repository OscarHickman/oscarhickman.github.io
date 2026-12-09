import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Card from '../src/components/ui/Card.vue'
import Link from '../src/components/ui/Link.vue'
import Meta from '../src/components/ui/Meta.vue'
import Section from '../src/components/ui/Section.vue'
import Tag from '../src/components/ui/Tag.vue'

// Markup snapshots: a change to a primitive's HTML shows up as a snapshot diff.
// After an intended change, update them with `pnpm vitest run -u`.
const global = { stubs: { RouterLink: { template: '<a class="router-link-stub"><slot /></a>' } } }

describe('uI primitive snapshots', () => {
  it('card as a plain block', () => {
    expect(mount(Card, { slots: { default: 'Body' } }).html()).toMatchSnapshot()
  })

  it('card as an external link', () => {
    expect(mount(Card, { props: { href: 'https://example.com' }, slots: { default: 'Body' } }).html()).toMatchSnapshot()
  })

  it('card as an internal link', () => {
    expect(mount(Card, { props: { href: '/papers' }, slots: { default: 'Body' } }).html()).toMatchSnapshot()
  })

  it('tag', () => {
    expect(mount(Tag, { slots: { default: 'Rust' } }).html()).toMatchSnapshot()
  })

  it('link, external', () => {
    expect(mount(Link, { props: { href: 'https://arxiv.org' }, slots: { default: 'arXiv' }, global }).html()).toMatchSnapshot()
  })

  it('link, internal', () => {
    expect(mount(Link, { props: { href: '/talks' }, slots: { default: 'Talks' }, global }).html()).toMatchSnapshot()
  })

  it('meta with every field', () => {
    expect(mount(Meta, { props: { date: '2026', venue: 'MNRAS', id: 'arXiv:2611.13083' } }).html()).toMatchSnapshot()
  })

  it('meta with only a slot', () => {
    expect(mount(Meta, { slots: { default: 'Durham' } }).html()).toMatchSnapshot()
  })

  it('section with a title', () => {
    expect(mount(Section, { props: { title: 'Contact', id: 'contact' }, slots: { default: '<p>Text</p>' } }).html()).toMatchSnapshot()
  })

  it('section marked first, without a title', () => {
    expect(mount(Section, { props: { first: true }, slots: { default: '<p>Text</p>' } }).html()).toMatchSnapshot()
  })
})
