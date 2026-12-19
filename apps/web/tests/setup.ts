import { configure } from '@testing-library/react'

// findBy* and waitFor give up after 1 s by default. On a normal run every wait
// here settles in well under 150 ms, but when turbo runs several suites at
// once (or CI shares a slow runner) form validation and re-renders can pass
// 1 s and fail a correct test. 5 s keeps a real hang visible while absorbing
// load spikes.
configure({ asyncUtilTimeout: 5000 })
