# Contributing to AGI-Ledger

You're adding your belief about AGI to a permanent, public record. Here's how.

There are two doors. **Door A (web form) is coming.** For now, use **Door B (pull request).**

---

## Door B — open a pull request

You need a GitHub account. That's the only barrier, and it's intentional: it's how your
take gets attributed to *you* on the permanent record.

1. **Fork** this repository.
2. **Copy the template:** copy [`takes/_TEMPLATE.md`](takes/_TEMPLATE.md) to a new file at
   `takes/<your-github-username>--<short-slug>.md`
   - Example: `takes/ada-lovelace--minds-not-tools.md`
   - The slug is a few words describing your take, lowercase, hyphen-separated.
3. **Fill it in.** Every field has its options explained right above it in plain English.
   - Pick **one** option per question and delete the other option lines.
   - None fit? Write `other` and explain in your write-up.
4. **Write the three sections:** *My take*, *Why*, and *What would change my mind*.
5. **Open a pull request.** A maintainer reviews it and merges.

You don't add the bookkeeping fields (`id`, `created`, `version`, `faction`) — those are
stamped for you at merge. See [`takes/_EXAMPLE--oracle-not-agents.md`](takes/_EXAMPLE--oracle-not-agents.md)
for a complete model.

---

## The rules

These keep the Ledger a dataset instead of a dumpster:

1. **A falsifier is required.** "What would change my mind" must name one specific,
   realistic thing. No falsifier = not merged.
2. **One position per axis.** The structured fields are what make the belief-map possible.
   Pick clearly; use `other` + prose when nothing fits.
3. **Your words.** Write your own reasoning. AI-generated filler is removed on sight — an
   AGI-opinions site drowning in AI-generated opinions would be its own punchline.
4. **One take per idea.** Don't cram three unrelated positions into one file. Open more.
5. **Be specific, not vague.** A claim that commits to something beats a claim that
   hedges everything.

We won't reject a take for being *wrong* or unpopular. Disagreement is the point. We
reject takes that are unfalsifiable, off-topic, plagiarized, or slop.

---

## Changing your mind later (this is encouraged)

The Ledger is longitudinal. As AGI develops, revisit your take:

- Edit your own file, update the position, and add an entry to `revisions` with the date
  and a one-line summary of what changed and why.
- Git keeps every previous version. Nothing is erased — we *want* the trail of how your
  thinking evolved.

---

## Voting *(coming)*

After merge, others react to your take (👍 / 👎). Reactions are tallied with conviction
and decay rules. Takes voted down past a quorum move to a public **graveyard** — archived,
never deleted. Being on the Ledger means being on the record, win or lose.

---

*Questions? Open an issue. Make your claim.*
