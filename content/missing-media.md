# Missing media — final state

Originally 34 files referenced by migrated content returned 404 on the live server and
were absent from the WXR export's attachment records.

## Recovered (10) — 2026-12-06, from `wp-content.zip`

The `2015/09` restaurant images survived under WordPress's rename-on-reupload suffixes
(`antalya.png` → `antalya-2.png`, `eethuisspalbeek.png` → `eethuisspalbeek-1.png`, ...).
These are re-uploads of the same images (assumption: same or near-identical content;
the originals no longer exist anywhere). They used to live in `content/pages/meme-kitchen/images/` (that page was removed in 2026-12; its food info moved to the Locatie page).

- antalya-2.png / antalya-2-300x291.png
- eethuisspalbeek-1.png / eethuisspalbeek-1-300x300.png
- little_india-2.png / little_india-2-300x234.png
- tasty-logo-2.jpg / tasty-logo-2-300x165.jpg
- tberbroekeneerke-2.png / tberbroekeneerke-2-300x194.png

## Permanently missing (24)

Not in `wp-content.zip` either — the folders `uploads/2019/03` (partial), `uploads/2019/09`
and `uploads/2020/02` are absent from the backup entirely. No recovery source remains.
The Markdown keeps the original `/wp-content/uploads/...` references, which 404 today.

Affected content:

- `pages/meme-kitchen/page.md` (removed 2026-12, content moved to /locatie/#food) — 20 menu-card photos from the 2020 meme kitchen event (Ali, Antalya 2020, Chanry-Herk, little-india 2020, one Facebook photo)
- `posts/bestaande-controller-aanpassen-update-2/post.md` — `IMG_20190304_161453.jpg`
- `posts/soft-circuits-workshop/post.md` — `Workshop-soft-circuits-v2.pdf` (linked handout)
- `pages/t-shirts-hoodies-2019/page.md` — `BrixelLogo-Middel.jpg` (merch mockup)

## Still-missing URLs

https://www.brixel.be/wp-content/uploads/2019/03/IMG_20190304_161453-1024x768.jpg
https://www.brixel.be/wp-content/uploads/2019/03/IMG_20190304_161453.jpg
https://www.brixel.be/wp-content/uploads/2019/05/Workshop-soft-circuits-v2.pdf
https://www.brixel.be/wp-content/uploads/2019/09/BrixelLogo-Middel.jpg
https://www.brixel.be/wp-content/uploads/2020/02/56158145_2099298023510418_1560906065871110144_n.jpg
https://www.brixel.be/wp-content/uploads/2020/02/Ali-_2020_1.jpg
https://www.brixel.be/wp-content/uploads/2020/02/Ali-_2020_2.jpg
https://www.brixel.be/wp-content/uploads/2020/02/Ali-_2020_3.jpg
https://www.brixel.be/wp-content/uploads/2020/02/Ali-_2020_4.jpg
https://www.brixel.be/wp-content/uploads/2020/02/Ali-_2020_5.jpg
https://www.brixel.be/wp-content/uploads/2020/02/Ali-_2020_6.jpg
https://www.brixel.be/wp-content/uploads/2020/02/Antalya_2020_1.png
https://www.brixel.be/wp-content/uploads/2020/02/Antalya_2020_2.jpg
https://www.brixel.be/wp-content/uploads/2020/02/Antalya_2020_3.jpg
https://www.brixel.be/wp-content/uploads/2020/02/Antalya_2020_4.jpg
https://www.brixel.be/wp-content/uploads/2020/02/Antalya_2020_5.jpg
https://www.brixel.be/wp-content/uploads/2020/02/Antalya_2020_6.jpg
https://www.brixel.be/wp-content/uploads/2020/02/chanry-herk-1024x794.png
https://www.brixel.be/wp-content/uploads/2020/02/Chanry-Herk-1.jpg
https://www.brixel.be/wp-content/uploads/2020/02/Chanry-Herk-2.jpg
https://www.brixel.be/wp-content/uploads/2020/02/Chanry-Herk-3.jpg
https://www.brixel.be/wp-content/uploads/2020/02/Chanry-Herk-4.jpg
https://www.brixel.be/wp-content/uploads/2020/02/little-india-1.jpg
https://www.brixel.be/wp-content/uploads/2020/02/little-india-2.jpg
