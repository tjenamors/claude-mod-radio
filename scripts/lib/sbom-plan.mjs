// What `node scripts/sbom.mjs` does, as pure functions: scripts/sbom.mjs only fetches and writes.

/** @typedef {{ isHelp: boolean, isDryRun: boolean, repo: string | undefined, out: string }} SbomArgs */

export const DEFAULT_OUT = 'sbom.spdx.json'

export const USAGE = `Usage: node scripts/sbom.mjs --repo OWNER/REPO [--out FILE] [--dry-run]

Writes the repository's software bill of materials (SPDX JSON), exported from
GitHub's dependency graph with the GitHub CLI (gh api, so GH_TOKEN or gh auth login).

  --repo OWNER/REPO  the repository (in Actions: $GITHUB_REPOSITORY)
  --out FILE         where to write it (default: ${DEFAULT_OUT})
  --dry-run          print what would be fetched and written, fetch nothing
  -h, --help         show this help`

const OWNER_REPO = /^[\w.-]+\/[\w.-]+$/

/**
 * Reads the command line; unknown flags, a missing value and no repo (unless asking for help) are errors.
 * @param {readonly string[]} argv
 * @returns {SbomArgs | { error: string }}
 */
export function parseSbomArgs(argv) {
  /** @type {SbomArgs} */
  const args = { isHelp: false, isDryRun: false, repo: undefined, out: DEFAULT_OUT }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    const value = argv[i + 1]
    if (arg === '-h' || arg === '--help') args.isHelp = true
    else if (arg === '--dry-run') args.isDryRun = true
    else if ((arg === '--repo' || arg === '--out') && value) {
      args[arg === '--repo' ? 'repo' : 'out'] = value
      i += 1
    } else return { error: `unknown or incomplete option: ${arg}` }
  }
  return args.repo || args.isHelp ? args : { error: '--repo OWNER/REPO is required' }
}

/**
 * The GitHub REST path of the repository's SBOM export.
 * @param {string} repo
 */
export function sbomEndpoint(repo) {
  if (!OWNER_REPO.test(repo)) throw new Error(`not an OWNER/REPO: ${repo}`)
  return `repos/${repo}/dependency-graph/sbom`
}

/**
 * The SPDX document from the API's reply, as the file's text; throws on anything else.
 * @param {string} reply
 */
export function sbomText(reply) {
  let parsed
  try {
    parsed = JSON.parse(reply)
  } catch {
    throw new Error('the SBOM reply is not JSON')
  }
  const sbom = parsed?.sbom
  if (!String(sbom?.spdxVersion).startsWith('SPDX-') || !Array.isArray(sbom.packages)) {
    throw new Error('the reply holds no SPDX document with packages')
  }
  return `${JSON.stringify(sbom, null, 2)}\n`
}
