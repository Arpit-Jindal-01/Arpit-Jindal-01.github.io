# TODO: things only Arpit can supply

Nothing below has been invented to fill the gap. Each item says what is missing and where it goes.

## Case studies (src/data/projects.ts)

Every case study has a summary, the problem, Arpit's role, the stack, key features, results,
screenshots and its links. These are the gaps:

- [ ] **RMS: the Food Costa owner's own words.** The "From the client" block on /work/rms shows a
      placeholder until `testimonial.quote` is filled in. A suggested draft to send the owner, to
      approve or rewrite in their own words (it goes on the site only once they have said yes):
      > "Arpit built our restaurant software in under two weeks. We use it every day for purchases,
      > staff attendance and salaries, and it runs on our own laptop without the internet."
- [ ] **TimeLock: screenshots with activity.** The four new screenshots are real but show a fresh
      deployment (zero predictions). To show it in use: in Dev Mode, create two or three
      predictions and place a stake, then take the same screenshots again.
- [ ] **NFT Auction and Copilot CLI: a measurable result.** Neither repository has a test suite or
      any other count to quote. Add one only if a real number exists (e.g. article reads on DEV).
- [ ] **Demo GIFs.** A 5 to 10 second screen recording of using the app (TrackZa, Sangam, RMS).
      TrackZa's can be recorded from its live demo; Sangam and RMS need a recording from a phone
      or the restaurant laptop.

Settled: PrithviNet's live demo is linked. Wordoo is an Android APK, so its app screenshots stand in for a demo. TrackZa and
Sangam keep only their live links.

## Domain

- [x] **Custom domain.** arpitdev.live (registered at name.com, expires 12 Dec 2027). `public/CNAME` holds it,
      `SITE_URL` in `src/data/seo.ts` defaults to https://arpitdev.live, and the name.com DNS has four A records
      (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) plus a `www` CNAME to
      arpit-jindal-01.github.io. The old arpit-jindal-01.github.io address redirects to it.

## Copy

- [x] **About → "What's next".** Approved. Now reads "Building now: TrackZa, RMS in daily use at Food Costa, and
      web tools for the Money Matters Club. Learning what it takes to keep software running for real
      users." Swap in what you are actually learning right now if you want it more specific.
