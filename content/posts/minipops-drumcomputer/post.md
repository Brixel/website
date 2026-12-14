---
title: 'MiniPops drumcomputer'
slug: 'minipops-drumcomputer'
kind: 'post'
date: '2023-09-09T17:08:14'
updated: '2025-01-15T08:53:13'
author: 'admin'
categories: ['projects']
description: 'Gemaakt door: Steve Wat is het?Een toestel dat de legendarische MiniPops drumcomputer emuleert. De originele drumcomputer is onder andere gebruikt door Jean-Michel Jarre. Dit toestel is een kloon van '
ogImage: '/media/posts/minipops-drumcomputer/Screenshot_2024-12-21-23-50-18-54_92460851df6f172a4592fca41cc2d2e6.jpg'
oldUrl: '/minipops-drumcomputer/'
---

Gemaakt door: Steve

**Wat is het?**  
Een toestel dat de legendarische MiniPops drumcomputer emuleert. De originele drumcomputer is onder andere gebruikt door Jean-Michel Jarre. Dit toestel is een kloon van de originele “analoge” versie, met voorgeprogrammeerde ritmes en de mogelijkheid om de verschillende “instrumenten”, zoals de bassdrum, bongo, en zelfs de koebel in- of uit te schakelen.

**Hoe werkt het?**  
Het geheel werkt op een Arduino Pro Mini. Er zijn 9 digitale inputs voor de schakelaars, 1 voor elk “instrument” waarvan er 8 in totaal zijn, en eentje om het ritme te starten of stoppen.  
Er is ook een potentiometer voorzien om de snelheid van het ritme te bepalen, en om het ritme te selecteren.

Verder is er ook een output voor zogenaamde “control voltage”, ook wel afgekort als “CV”. Dit is de manier waarop vroegere modulaire synthesizers werkten, en tegenwoordig ook de EuroRack modules werken.

Er is een zogenaamde “CV Clock” en ook een MIDI clock voorzien zodat andere synthesizers kunnen synchroniseren met het tempo van deze drummachine.

Het mono audiosignaal wordt uiteindelijk via een rudimentaire digitaal-naar-analoog converter (DAC) aangesloten op een PWM-pin van de Arduino naar de output (bvb een mengpaneel) gestuurd.

**Waarom heb je het gemaakt?**  
Omdat ik een beetje een muziek- en synthesizer nerd ben, en me dit een leuke uitdaging leek.  
Het plan is om uiteindelijk later een modulaire versie te bouwen welke geintegreerd kan worden in mijn modulaire synthesizer. De versie die ik nu gemaakt heb, kan door iedereen in de space gebruikt worden in het muzieklab.

**Wat leer je hieruit?**  
– Programmeren (Arduino)  
– Basis elektronica (Knoppen, leds en connectoren solderen, en het bouwen van een DAC)  
– Behuizing uittekenen op een plan en uitsnijden + graveren met de lasercutter in MDF

## Video

<iframe loading="lazy" title="Project: MiniPops drumcomputer" width="640" height="360" src="https://www.youtube.com/embed/F8POD-PNEbg?feature=oembed" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen=""></iframe>

![](/media/shared/Screenshot_2024-12-21-23-50-18-54_92460851df6f172a4592fca41cc2d2e6-1024x465.jpg)

Voorzijde van de MiniPops drumcomputer

![](/media/posts/minipops-drumcomputer/IMG_20230524_175625-1024x461-1.jpg)

Elektronica van de MiniPops drumcomputer
