# Ethical Hacking, a skill for Claude

**You found a security problem. Now you need a score, a fix and a report that people will read.** This free skill helps you with that, and with everything before it: getting permission, planning the test, and testing without breaking things.

![On the left, messy handwritten notes about a bug in a web shop. On the right, the finished report: a title, a score of 6.5, what could happen, how to fix it, and the evidence.](docs/notes-to-report.png)

<sub>The shop and the bug are made up. [Read the full example report](examples/report.md).</sub>

[Website](https://ethical-hacking-skill.vercel.app) | [Install](#install) | [What's new](CHANGELOG.md)

## Install

**In Claude Code**, run these two lines:

```
/plugin marketplace add geemalfernando/ethical-hacking-skill
/plugin install ethical-hacking@geemal-security
```

**In the Claude app**, [download the zip](https://ethical-hacking-skill.vercel.app/install) and upload it where you manage your skills.

Then just talk to Claude:

> Help me plan a security test of my own web app

> Is this scanner result real or a false alarm?

> Turn these notes into a pentest report

## What it helps with

| When | What you get |
|---|---|
| **Before the test** | Questions about who owns the system and what you may touch, then a short checklist based on OWASP and CIS guides |
| **During the test** | The smallest harmless way to prove a problem, and what to write down or hide |
| **When you found something** | A check if it's real, and a CVSS 3.1 score that is calculated with code |
| **At the end** | One easy page for the manager, and clear steps and fixes for the developer |
| **After the fix** | A retest, or a polite mail to the owner of the system |

It also gives hints for CTFs and helps with your lab notes.

### Can your system handle a busy day?

The skill can plan a load test too. It works out how many visitors you should expect, starts with two, and goes up slowly. When the system gets slow or shows errors, the test stops by itself.

## Only need a score?

You don't have to install anything. Answer 8 easy questions [on the website](https://ethical-hacking-skill.vercel.app). Nothing leaves your browser.

[![The score tool on the website: simple questions on the left, and a score of 6.5 Medium on the right.](docs/score-tool.png)](https://ethical-hacking-skill.vercel.app)

## What it won't do

It doesn't write exploits, malware or phishing pages. It doesn't help to hide from detection or to take a system down.

No permission for a system? Then it helps you practise on a lab on your own computer.

## Please be careful

- **Ask first.** Only test systems that you own or have written permission for. Laws differ by country, and this is not legal advice.
- **Check everything.** Claude can be wrong. Look at every finding yourself before you send a report.
- **Hide secrets.** Remove passwords, tokens and personal data before you paste anything into a chat.
- **Know what is tested.** The score code and the load test script have automatic tests. The rest are instructions for Claude, so results can vary.

## Say hi

I'm [Geemal](https://my-protofolio-duskey.vercel.app/), an IT and cyber security student at the University of Moratuwa in Sri Lanka. I made this with Claude's help.

If something is wrong or missing, please [open an issue](https://github.com/geemalfernando/ethical-hacking-skill/issues). Just never post real client findings or live targets there.

## License

You can use this under the [MIT license](LICENSE-MIT) or the [Apache License 2.0](LICENSE-APACHE), whichever you like better. If you send a change, it is shared under both. The fonts on the website have their own [open license](site/public/fonts).

Not an official Anthropic product.
