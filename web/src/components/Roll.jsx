/* Letter-roll text: two stacked copies of a word, split into letters; on hover each letter of the first slides up
   and its twin slides in after it, a few milliseconds apart. Screen readers get the word once, from `label`. */
export default function Roll({ text, className = '' }) {
  const chars = [...text]
  const row = (cls) => (
    <span className={cls} aria-hidden="true">
      {chars.map((c, i) => <span key={i} style={{ '--i': i }}>{c === ' ' ? ' ' : c}</span>)}
    </span>
  )
  return (
    <span className={`roll ${className}`}>
      <span className="sr-only">{text}</span>
      {row('roll__a')}
      {row('roll__b')}
    </span>
  )
}
