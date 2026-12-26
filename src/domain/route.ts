import type { RankedIncident } from './priority'

/** "C4" is row C (street), column 4 (avenue). */
const position = (id: string) => ({ row: id.charCodeAt(0) - 65, col: Number(id.slice(1)) - 1 })
const idAt = (row: number, col: number) => `${String.fromCharCode(65 + row)}${col + 1}`

export function distance(a: string, b: string): number {
  const p = position(a)
  const q = position(b)
  return Math.abs(p.row - q.row) + Math.abs(p.col - q.col)
}

/** A shortest path: along the starting street first, then along the avenue. */
export function route(from: string, to: string): string[] {
  const start = position(from)
  const end = position(to)
  const path = [from]
  let { row, col } = start
  while (col !== end.col) path.push(idAt(row, (col += Math.sign(end.col - col))))
  while (row !== end.row) path.push(idAt((row += Math.sign(end.row - row)), col))
  return path
}

/** Problems drivers care about, in the order they are met along the path. */
export function routeProblems(ranked: RankedIncident[], path: string[]): RankedIncident[] {
  return path.flatMap((id) =>
    ranked.filter((r) => r.intersection.id === id && r.incident.type !== 'sensor_fault'),
  )
}
