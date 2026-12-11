# TODO: things only Arpit can supply

Nothing below has been invented to fill the gap. Each item says what is missing and where it goes.

## Case studies (src/data/projects.ts)

Every case study already has: a one-line summary, the problem, Arpit's role, the stack, key
features, results, at least one screenshot, and its links. These are the gaps:

- [ ] **RMS: a real quote from the owner of Food Costa.** The "From the client" block on
      /work/rms shows a placeholder until `testimonial.quote` is filled in (rms entry). Ask the owner
      for one or two sentences, and their permission to show them.
- [ ] **RMS: live demo / GitHub.** None, by design (client software, offline, private). The page
      says so. Nothing to do unless a demo build is made.
- [ ] **TrackZa: GitHub link.** Code is private; the live demo is linked. Add a repo link only if it
      becomes public.
- [ ] **Sangam: GitHub link.** Code is private; the download page is linked. Same as above.
- [ ] **Wordoo: live demo.** Only the team repository is linked. Add a web build or store link if one exists.
- [ ] **PrithviNet: live demo.** Only the repository is linked. Add a deployed URL if there is one.
- [ ] **NFT Auction (Midnight): live demo, more screenshots, a measurable result.** One screenshot
      only; results are "ZK privacy-preserving bids" and "4 lifecycle stages", which are not
      measurements. Add e.g. contract test count if there are tests.
- [ ] **TimeLock: working live demo and more screenshots.** The GitHub Pages demo does not load, so
      only the repository is linked; one screenshot only.
- [ ] **Copilot CLI: a measurable result.** Results are "plain English to shell" and "1 published DEV
      article". Add something countable if there is one (e.g. article reads), or leave as is.
- [ ] **Demo GIFs.** No project has a demo GIF yet. A short screen recording of TrackZa, Sangam and
      RMS would be the most useful.

## Domain

- [ ] **Custom domain.** Still on arpit-jindal-01.github.io. When a domain is bought, tell Claude the
      name: it adds `public/CNAME`, sets the DNS records (four A records 185.199.108.153,
      185.199.109.153, 185.199.110.153, 185.199.111.153 and a `www` CNAME to
      arpit-jindal-01.github.io) and switches `SITE_URL` in the Pages workflow.

## Copy to check

- [ ] **About → "What's next".** Now reads "Building now: TrackZa, RMS in daily use at Food Costa, and
      web tools for the Money Matters Club. Learning what it takes to keep software running for real
      users." Swap in what you are actually learning right now if you want it more specific.
