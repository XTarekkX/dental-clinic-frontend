/**
 * Lightweight client-side option search used by SearchableSelect.
 *
 * The catalog lists are small (a few hundred entries), so a single pass with a
 * cheap score is faster than any index we could build, and it keeps the
 * component dependency-free.
 */

/** Lowercases and collapses whitespace so "Crown   removal" === "crown removal". */
export function normalizeOptionText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ')
}

/**
 * Scores how well `label` matches `query`.
 *  - 0: exact match
 *  - 1: label starts with the query
 *  - 2: query starts at a word boundary ("... crown" / "...(crown" / ".../crown")
 *  - 3: query appears somewhere else
 *  - -1: no match
 */
function scoreMatch(label: string, query: string): number {
  if (label === query) return 0
  if (label.startsWith(query)) return 1

  const index = label.indexOf(query)
  if (index < 0) return -1
  if (index === 0) return 1

  const previous = label.charAt(index - 1)
  return previous === ' ' || previous === '(' || previous === '-' ||
      previous === '/' || previous === '.' || previous === ','
    ? 2
    : 3
}

/**
 * Filters and ranks options against `query`, keeping the original order when
 * the query is empty and ranking better matches first otherwise.
 * Ties keep their original position so results stay stable while typing.
 */
export function filterRanked<T>(
  options: readonly T[],
  query: string,
  getLabel: (option: T) => string,
): T[] {
  const normalizedQuery = normalizeOptionText(query)
  if (normalizedQuery === '') return [...options]

  const matches: Array<{ score: number; index: number; option: T }> = []

  for (let index = 0; index < options.length; index += 1) {
    const option = options[index]
    const score = scoreMatch(
      normalizeOptionText(getLabel(option)),
      normalizedQuery,
    )
    if (score >= 0) matches.push({ score, index, option })
  }

  matches.sort((a, b) => a.score - b.score || a.index - b.index)
  return matches.map((match) => match.option)
}
