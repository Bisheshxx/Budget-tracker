import { releaseApiUrlProblem } from './release-env.ts'

// Runs on the EAS builder (the eas-build-post-install hook) and in the
// mobile-update workflow, so a release without a usable API URL stops here.
const problem = releaseApiUrlProblem(process.env.EXPO_PUBLIC_API_URL)
if (problem) {
  console.error(
    `${problem}. Set it in the EAS environment this release uses (see apps/mobile/README.md).`,
  )
  process.exit(1)
}
