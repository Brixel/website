---
title: 'Harry plotter'
slug: 'harry-plotter'
kind: 'post'
date: '2018-11-07T19:09:38'
updated: '2025-08-28T08:51:25'
author: 'admin'
categories: ['3d-printing', 'projects']
description: 'Wat is het? De HP7475 is een pen plotter, uitgebracht in 1983 met een toenmalig prijskaartje van $1895. We hebben het toestel bestudeerd en uitgezocht uit of we het wat coolere dingen kunnen laten doe'
ogImage: '/media/posts/harry-plotter/WP_20150407_23_01_38_Pro.jpg'
oldUrl: '/harry-plotter/'
---

### Wat is het?

De HP7475 is een pen plotter, uitgebracht in 1983 met een toenmalig prijskaartje van $1895.  
We hebben het toestel bestudeerd en uitgezocht uit of we het wat coolere dingen kunnen laten doen dan saaie grafiekjes printen.

Door een 3D geprinte houder te printen die ook balpennen kan houden kunnen we er nu ook pentekeningen mee maken.

### Hoe werkt het?

De plotter heeft 6 verschillende pennen (of beter: stiften) in een pennenhouder (carrousel).  
Als de plotter het SP commando binnenkrijgt, draait de carrousel tot de juiste pen binnen het bereik van de houder is, waarna deze de pen grijpt.

Voor de communicatie maakt de plotter gebruik van het HPGL protocol, deze instructies worden gestuurd over een seriële interface (via een USB naar Serieel kabel in ons geval).

Voorbeeld HPGL code:

IN; SP1; PU400,100; PD800,100; PU;  
Deze code zal:

- (IN;) De plotter initialiseren,
- (SP1;) Pen 1 selecteren,
- (PU400,100) De pen verplaatsen naar coördinaten 400,100 met de (PU) 'pen up', pen omhoog,
- (PD800,100;) De pen verplaatsen naar coördinaten 800,100 met de (PD) 'Pen down', pen omlaag.
- (PU;) 'Pen Up', pen opnieuw omhoog.

### Waarom heb je het gemaakt?

Een van onze leden kwam met deze printer naar de space en we hebben samen bekeken hoe we deze konden aansturen en of we er leuke dingen mee konden maken.

### Wat leer je hier uit?

\- 3D Design / printen (penhouders)  
\- HPGL interface taal  
\- Hoe zo'n toestel werkt

### Meer info:

The complete HPGL reference: [http://www.hpmuseum.net/document.php?catfile=213](http://www.hpmuseum.net/document.php?catfile=213)  
Originele documentatie van de printer: [http://www.hpmuseum.net/document.php?hwfile=768](http://www.hpmuseum.net/document.php?hwfile=768)

### Foto's:

![](/media/posts/harry-plotter/WP_20150407_23_01_32_Pro-1-300x168.jpg) ![](/media/posts/harry-plotter/WP_20150407_23_01_38_Pro-300x168.jpg) ![](/media/posts/harry-plotter/WP_20151218_23_40_33_Pro-300x168.jpg) ![](/media/posts/harry-plotter/WP_20151218_23_40_51_Pro-300x168.jpg)
