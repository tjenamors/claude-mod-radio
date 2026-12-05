import type { RunCommand, RunResult } from '../../lib/process/run-command.types'

/** A RunCommand double: answers each call from `answer` and records the argv it was given. */
export type FakeRunner = RunCommand & { readonly calls: ReadonlyArray<readonly string[]> }

export const fakeRunner = (answer: (argv: readonly string[]) => RunResult | Promise<RunResult>): FakeRunner => {
  const calls: Array<readonly string[]> = []
  const run = async (argv: readonly string[]): Promise<RunResult> => {
    calls.push([...argv])
    return answer(argv)
  }
  return Object.assign(run, { calls })
}

export const exited = (exitCode: number, stdout = '', stderr = ''): RunResult => ({ exitCode, stdout, stderr })
