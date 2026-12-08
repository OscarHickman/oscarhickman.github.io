// Bans raw hex colours, px lengths and ms/s durations in component files.
// Components must use the tokens in src/styles/tokens.css instead.
// Exception: px inside @media / @container queries, where custom properties don't work.

const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi
const PX = /(?<![\w.-])(?:\d+(?:\.\d*)?|\.\d+)px\b/g
const MS = /(?<![\w.-])(?:\d+(?:\.\d*)?|\.\d+)ms\b/g
const SECONDS = /(?<![\w.-])(?:\d+(?:\.\d*)?|\.\d+)s\b/g // only checked inside <style>, where text like "1990s" can't occur

// Replace comments with spaces so indexes still line up with the source
function blank(text, pattern) {
  return text.replace(pattern, m => m.replace(/[^\n]/g, ' '))
}

function isInQuery(text, index) {
  const lineStart = text.lastIndexOf('\n', index) + 1
  return /^\s*@(?:media|container)\b/.test(text.slice(lineStart, index))
}

export default {
  meta: {
    type: 'suggestion',
    docs: { description: 'Use design tokens instead of raw hex, px or ms values in components' },
    schema: [],
    messages: {
      hex: 'Raw colour "{{ value }}": use a colour token from src/styles/tokens.css.',
      px: 'Raw length "{{ value }}": use a spacing, type, radius or border token.',
      time: 'Raw duration "{{ value }}": use --dur-fast or --dur-slow.',
    },
  },
  create(context) {
    const source = context.sourceCode
    return {
      Program() {
        const text = blank(blank(source.text, /\/\*[\s\S]*?\*\//g), /(?<![:\w])\/\/[^\n]*/g)
        const styleRanges = [...text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)]
          .map(m => [m.index, m.index + m[0].length])
        const inStyle = i => styleRanges.some(([a, b]) => i >= a && i < b)

        const check = (pattern, messageId, filter = () => true) => {
          for (const m of text.matchAll(pattern)) {
            if (!filter(m.index))
              continue
            context.report({
              loc: { start: source.getLocFromIndex(m.index), end: source.getLocFromIndex(m.index + m[0].length) },
              messageId,
              data: { value: m[0] },
            })
          }
        }

        check(HEX, 'hex')
        check(PX, 'px', i => !isInQuery(text, i))
        check(MS, 'time')
        check(SECONDS, 'time', inStyle)
      },
    }
  },
}
