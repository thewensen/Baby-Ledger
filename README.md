# Baby Ledger 宝宝日记

One-tap baby tracker: breastfeeding (left/right timers, "next side" hint), pumped milk, formula, pumping, diapers, sleep/wake, clothes, bath, medicine, tummy time, notes. English / 中文.

- Static site on GitHub Pages, no build. `index.html`, `css/app.css`, `js/app.js`.
- Data in the same Supabase project as Iron Ledger (`public.docs`, paths `baby/e/<id>` and `baby/settings`). Sign in with the Iron Ledger account; both parents use the same account to share the log.
- Tap = log now (Undo/Edit toast). Long-press = log with details. Timeline tab edits/deletes and adds past entries.
- Works offline; syncs every 15 s while open.
