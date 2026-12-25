import { RELEASE_URLS, releaseUrlProblem } from './release-env.ts'

// Runs on the EAS builder (the eas-build-post-install hook) and in the
// mobile-update workflow, so a release without usable URLs stops here.
const problems = RELEASE_URLS.map((name) =>
  releaseUrlProblem(name, process.env[name]),
).filter((problem) => problem !== null)

if (problems.length > 0) {
  console.error(
    `${problems.join('. ')}. Set them in the EAS environment this release uses (see apps/mobile/README.md).`,
  )
  process.exit(1)
}
