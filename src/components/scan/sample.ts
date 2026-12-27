/** A made-up scan for the public pages. The person and the companies don't exist. */

export const samplePosting = `Frontend Engineer
Northwind Labs, remote in India, full time

About the role
You will build our customer dashboard in React and TypeScript, on Next.js. It talks to a GraphQL gateway and a few older REST APIs, so you should be comfortable with both.

What you will do
- Own features in React from the first sketch to release.
- Build and document components for our design system.
- Keep the product usable for everyone. Accessibility is part of done here.
- Write tests that catch real bugs, including end-to-end tests in Playwright.

What we look for
- Three years or more with React and TypeScript.
- Experience shaping GraphQL queries with backend engineers.
- A clear Git history and careful code review.

How we work
We are a team of nine across three time zones. We plan in two week cycles, write decisions down and keep Fridays free of meetings.`

export const sampleResume = `Asha Rao
Pune, India   asha.rao@example.com   github.com/example

Experience
Lumen Pay\t2023 to now
Frontend Engineer
- Rebuilt checkout in React and TypeScript on Next.js.
- Started the component library now used by three product teams.
- Moved order history off older REST APIs.
- Cover every release with unit and end-to-end tests.
Kite & Co\t2021 to 2023
Junior Developer
- Fixed accessibility problems across the storefront.
- Set up Git review rules for a team of six.

Skills
React, TypeScript, Next.js, REST APIs, CSS, Git

Education
B.Tech, Computer Engineering\t2021`

export const sampleMatched = ['React', 'TypeScript', 'Next.js', 'REST APIs', 'Accessibility', 'Tests', 'Git']

export const sampleMissing = ['GraphQL', 'Design systems', 'Playwright']

export const sampleChanges = [
  'Add GraphQL to the Lumen Pay project if you used it there. The posting asks for it twice.',
  'Call the shared component library at Lumen Pay a design system.',
  'Say which end-to-end tool you used. Playwright is named in the posting.',
]
