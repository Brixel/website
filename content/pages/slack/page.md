---
title: 'Slack'
slug: 'slack'
kind: 'page'
template: 'slack'
date: '2016-09-28T10:56:17'
updated: '2026-12-16T16:03:43'
author: 'admin'
categories: []
description: 'Chat met ons op Slack. Verifieer via Turnstile om de uitnodigingslink te onthullen.'
ogImage: null
oldUrl: '/slack/'
---

Dagelijkse communicatie tussen onze leden loopt hoofdzakelijk via onze Slack: tech/geek-onderwerpen, hulp bij vraagstukken en de details van onze evenementen.

De uitnodigingslink staat achter een Turnstile-check (anti-spam). Vink hieronder "Ik ben geen robot" aan en klik daarna op de knop om de link te zien.

<!--
  `template: 'slack'` routes this page to src/routes/slack/, which gates the
  invite link behind Cloudflare Turnstile (src/routes/slack/verify/+server.ts).
  The invite URL deliberately does NOT appear in this file — it lives only in
  the SLACK_INVITE_URL env var on the Worker.
-->
