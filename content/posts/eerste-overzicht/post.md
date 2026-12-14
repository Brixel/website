---
title: 'Eerste overzicht'
slug: 'eerste-overzicht'
kind: 'post'
date: '2019-01-16T09:02:46'
updated: '2019-01-16T09:02:46'
author: 'admin'
categories: ['ps4controller']
description: 'Update van 16/01/2019 Allright, &nbsp; Op dit moment zijn er 2 dingen die we willen proberen om een aangepaste ps4 controller te maken, geen van beide zijn 100% zeker, maar lijken haalbaar te zijn. We'
ogImage: null
oldUrl: '/eerste-overzicht/'
---

---

```
Update van 16/01/2019
```

Allright,

Op dit moment zijn er 2 dingen die we willen proberen om een aangepaste ps4 controller te maken, geen van beide zijn 100% zeker, maar lijken haalbaar te zijn. We verkiezen optie 1 omdat het minder complex is, maar werken ondertussen ook aan optie 2 als een plan B.

Wat zijn de opties:

#### 1: een bestaande controller aanpassen

Hiervoor hebben we gisteren een controller ontvangen. We hebben de controller opengehaald en uitgezocht waar alle knopjes op het hoofdbord terechtkomen.  
Dit was vrij duidelijk voor alle knopjes behalve de triggers L2 en R2. waar andere knopjes met 2 draadjes verbonden zijn (eentje voor signaal, eentje voor aarding) zijn de triggers met 4 draadjes verbonden.

Tussen deze draadjes zitten weerstandjes die het signaal omzetten in waardes die het hoofdbord snapt en doorgeeft naar de playstation, maar we vinden vrij weinig informatie over hoe dat in zijn werk gaat.

Het idee was om op de padjes op het hoofdbord nieuwe knopjes te solderen, maar al snel bleek dat dat niet zo simpel zal zijn. Op de padjes zit een laagje grafeen, dit geleid wel op het flexibele bordje, maar je kan er niet op solderen.

We zouden kunnen proberen deze laag weg te krabben tot we op het koper eronder komen (daarop kunnen we wel solderen), maar als we daar een fout maken en te veel wegkrabben is de hele controller verloren (en die zijn niet goedkoop).

Gelukkig hebben we via ali express een fabrikant gevonden die flexibele bordjes maakt die aan 1 kant op het hoofdbord passen, en aan de andere kant de mogelijkheid geven om nieuwe knopjes op te solderen.

Deze bordjes worden gebruikt om scuf controllers te maken, maar je kan ze dus ook voor andere dingen gebruiken :).

Dit bordje is in bestelling en zal over 2 à 3 weken aankomen. vanaf dan kunnen we eraan verder werken.

#### 2: Een software oplossing (gimx)

Optie 2 is om een software programma te gebruiken dat met de PS4 praat.

Het voordeel is hier dat we meer vrijheid hebben in wat we kunnen aanpassen, en dat we niets in de controlleren moeten wijzigen (stel dat deze controller stuk gaat kunnen we gewoon een andere koppelen).

Groot nadeel is wel dat er dus een computer moet zijn die de software draait, maar daar zijn oplossingen voor. Het idee is om een raspberry pi w (een heel kleine computer) te gebruiken om gimx te draaien.

Je kan deze software gebruiken met een toetsenbord en muis, of een andere game controller (stuur, joystick,...). Wij gaan zelf een gamepad maken door de knopjes te verbinden met een arduino (een andere kleine, maar veel minder krachtige computer).

De arduino doet zich voor op de raspberry pi als een game controller, en de raspberri doet zich voor op de ps4 als een ps4 controller (klinkt complex, maar valt best mee hoor).

Ook hier zijn er nog wat onderdelen onderweg uit china, maar die zijn al een tijdje eerder besteld dus dit zal iets sneller voortgang maken dan de eerste optie.
