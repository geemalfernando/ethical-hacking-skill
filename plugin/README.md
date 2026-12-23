# Ethical Hacking

Plan a legal security test, check what you found, score it, and write a clear report. For pentesters, bug bounty hunters and students.

## Use

Just ask:

- "Help me plan a security test of my own web app"
- "Is this scanner result real or a false alarm?"
- "Turn these notes into a pentest report"
- "Write a disclosure mail for this bug"
- "Can my app handle 40 visitors at the same time?"

It asks for permission and scope first. Without permission it suggests a practice lab.

## Install

```
/plugin install ethical-hacking --marketplace geemalfernando/ethical-hacking-skill
```

## What it will not do

It doesn't write exploits, malware or phishing pages, and it doesn't help to avoid detection. It doesn't help to overload or take down a system. It helps to confirm, explain, fix and detect a problem.

## What it runs

The plugin has only instructions. They contain two short pieces of Python: the CVSS calculation, and a load test script for Locust. Claude can run them with your normal permissions. The load test only goes to the address you give it, asks for permission first, and stops by itself on errors.

## Good to know

Only test systems you own or have written permission for. This is not legal advice. Check every finding yourself before you send a report.

[Website](https://ethical-hacking-skill.vercel.app), [privacy](https://github.com/geemalfernando/ethical-hacking-skill/blob/main/plugin/PRIVACY.md), [questions and bugs](https://github.com/geemalfernando/ethical-hacking-skill/issues)
