# Ethical Hacking: a Claude skill for legal security testing

It helps you plan a security test, check what you found, score it, and write a report that people understand and act on.

**[See the website](https://ethical-hacking-skill.vercel.app)**, with a CVSS score tool you can use right away.

For pentesters, bug bounty hunters and students. Free and open source.

## What it does

1. **Permission first.** It asks who owns the target and what you may test. No permission? It suggests a practice lab.
2. **Plan.** A short checklist for your target, based on OWASP and CIS guides.
3. **Safe testing.** Prove a problem with the smallest harmless step, then stop.
4. **Evidence.** What to write down, and what to hide.
5. **Checking.** Real finding, likely, or false alarm. It must not invent results.
6. **Scoring.** The CVSS 3.1 score is calculated with code, not guessed.
7. **Report.** One easy page for the manager, clear steps and fixes for the developer.
8. **Retest and disclosure.** Check the fixes, and write a polite mail to the owner.

**New: load testing.** Find out how many visitors your system can handle. It asks for permission first, goes up slowly, and stops by itself when the system gets slow or shows errors.

It also helps with CTF and lab notes.

[See an example report](examples/report.md) about a shop that doesn't exist.

## What it doesn't do

It doesn't write exploits, malware or phishing pages, and it doesn't help to avoid detection. It helps to confirm, explain, fix and detect a problem.

## Install

**Claude Code:**

```
/plugin marketplace add geemalfernando/ethical-hacking-skill
/plugin install ethical-hacking@geemal-security
```

**Claude app:** [download the zip](https://ethical-hacking-skill.vercel.app/install) and upload it where you manage your skills.

## Try it

- "Help me plan a security test of my own web app"
- "Turn these notes into a pentest report"
- "Is this scanner result real or a false alarm?"
- "Write a disclosure mail for this bug"
- "Can my app handle 40 visitors at the same time?"

## Good to know

- Only test systems you own or have written permission for. Laws differ by country, and this is not legal advice.
- Claude can be wrong. Check every finding yourself before you send a report.
- Hide passwords, tokens and personal data before you paste anything into a chat.
- The scoring code and the load test script have automatic tests. The rest are instructions for Claude, so results can vary.

## Help out

Ideas and fixes are welcome. [Open an issue](https://github.com/geemalfernando/ethical-hacking-skill/issues) first for bigger changes. Please never post real client findings or live targets there.

MIT license. Made by [Geemal Fernando](https://github.com/geemalfernando). Not an official Anthropic product.
