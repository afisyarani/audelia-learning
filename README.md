# Audelia Learning World

A Mandarin-first learning centre for a family preparing for SJK(C) in Malaysia. It works as a static website with an installable offline app and a separate optional family sync server.

![Today on a desktop](docs/home.png)

## A first lesson to try together

1. Choose **My learning path**, open **My classroom**, then pick **Week 1 · 3**. Put a book, ruler and pencil on the table.
2. Tap **Start today**. Listen to 请拿出铅笔, then tap the pencil when asked. Let the child try before revealing the answer.
3. Play teacher. Give the same instruction at the table and pick **Did it**, **Needed help** or **Try later**. Move the pencil and try again later.
4. Continue through word recognition, counting and a short book. The parent dashboard separates the spoken instruction, adult observation and maths answer.

| Phone home | First Mandarin lesson |
| --- | --- |
| ![Home at 390 pixels](docs/phone.png) | ![First greeting](docs/mandarin.png) |

## Maths and family practice

- Open [Maths lab](https://afisyarani.github.io/audelia-learning/#math) or the Maths card on Today. Tap operations to include or remove them. The tick marks show what will be in the set. Choose 1–4 digits for each number and 5, 10, 15 or 20 questions. Subtraction stays non-negative and division gives whole answers. With only single-digit division there are six distinct facts before repetition.
- Try **× and ÷** for two digits by one. **Challenge** mixes three digits by two. Choose **Practice** for hints and instant feedback, or **Quiz** for corrections at the end. Use the keypad, keyboard or multiple choice. Switch between vertical and horizontal layouts for addition, subtraction and multiplication. Division uses a horizontal layout. A scratchpad is available for working out each answer. Drawings clear when the question view changes.
- For one table, expand **Times tables** and choose 2–12. Each set covers all twelve facts in multiplication or division. **Print worksheet** makes a fresh set using the main settings, with the answers on a separate page.
- **Retry mistakes** gives another chance in practice mode. **Last score** shows the last ten sets, plus totals by operation across attempts including retries. Parents can filter by date. Practice and the daily trail have separate unfinished sets. The profile remembers the most recent settings. A new set replaces the unfinished one in that mode.
- Open [Solat & wuduk](https://afisyarani.github.io/audelia-learning/#faith) for illustrated steps. Pick a prayer and use the step list to jump to a rakaat. Toggle **Arab**, **Rumi** and **Maksud** for recall. The guides save the last step separately for wuduk and each prayer. **Cari gambar** is a picture-matching exercise to try together. The drawings are simplified. Ask a teacher to demonstrate posture and pronunciation.

## Parent guide

- **Today** starts a flexible plan. Select another day from the path whenever you like. Completion advances only when you choose **Next day**. Durations are suggested time budgets. Read, play or take a break as needed.
- **Explore** includes the dictionary, a school phrasebook, stroke practice, stories, science, maths, coding, family activities and all 22 original pages under **Activity library**. **Play** has short games. **My garden** shows completed trail steps, saved words and recent activities.
- Tap the language button to cycle English, BM and Chinese for the main navigation. Activity explanations use a mix of English, BM and Mandarin. Tap a dictionary entry to hear it, see a translation or save it.
- **Parents** opens with an arithmetic check to reduce accidental changes. Anyone using the device can solve this check. It does not authenticate a child or parent. Use separate trusted device accounts for privacy.
- Under **Learning settings & worksheets** choose minutes, weekly goals, difficulty by subject and school words. Use the optional placement activity for a starting point, or leave levels on Auto. Print practice sheets and answer keys through the browser print dialogue.
- Under **Profiles** add a nickname. Tap the avatar to switch. Activities save locally in this browser. Use **Backups & old progress** to export a private JSON file before clearing data or changing devices. Import on the second device and select the imported profile. A CSV is a report, not a restorable backup.
- On the original device and site address, choose the right profile and use **Import original activity saves** once. The original unprefixed records remain intact. Existing profile-specific legacy saves take priority. Legacy stars, artwork and book completions stay separate from new assessment scores. Standalone activities do not send a score into the lesson engine.
- **Solat & wuduk** is for adult-guided practice. The seven surahs pair unmodified Tanzil Arabic text with Rumi and brief Malay explanations. A parent can select a local recording of the displayed ayah or surah and repeat it. The recording stays on the device for that view only. No reciter audio is bundled and no score is assigned for recitation. The original doa library remains available as a separate family resource.

### Offline on a phone or iPad

Open the secured site online in Safari or Chrome and wait for **Offline ready**. On iPhone or iPad, choose Share → Add to Home Screen. Open the installed app online once and check the status there too. Each browser or installed app can have a different store. Try a lesson in airplane mode before travelling. Use **Parents → Offline & family sync → Verify & repair downloads** online if files were evicted. The whole course is a single download of about 5.5 MB. On an older installation, open online to let the updated pack download, then reload the page or reopen the installed app. Progress lives outside the cache.

Classroom and dictionary audio is bundled synthetic Mandarin. It is a practice aid that may mispronounce a tone or word. Whole stories and other spoken prompts use available device voices. For those activities a family member can read aloud when the required voice is unavailable.

### Panduan ringkas untuk ibu bapa

Buka laman semasa ada internet. Tunggu sehingga tertera **Offline ready**. Pada iPad, pilih **Kongsi → Tambah ke Skrin Utama** dan buka semula aplikasi semasa dalam talian. Cuba satu pelajaran dalam mod kapal terbang. Pilih **Ibu bapa** untuk melihat kemajuan, memilih tahap atau membuat salinan sandaran. Sebelum menukar peranti, eksport fail JSON dan simpan di tempat peribadi. Untuk latihan solat dan surah, bimbing anak secara bersemuka.

## Run locally on Windows

Use Node.js 22.14+ and Python 3. No front-end dependency installation or build step is required. From the repository root in PowerShell run

```powershell
npm test
py -m http.server 8080 --bind 127.0.0.1
```

Open [the local app](http://127.0.0.1:8080/). Opening the HTML file directly does not enable modules or service workers. The optional browser tests start their own local servers. In a second PowerShell window run

```powershell
py -m pip install playwright
py -m playwright install chromium webkit
py tests/browser.py
py tests/activities.py
```

## Hosting and changes

The root index uses relative URLs for both a project path and a domain root. For GitHub Pages use the repository's existing publishing workflow or select **Settings → Pages → Deploy from a branch → main → /(root)** after review. A feature branch does not update a Pages deployment that follows main. To roll back, revert the merge on GitHub and deploy the previous root. Keep a private backup first. Never commit backups, API tokens, named learner records or family server files.

After changing a lesson or media file run `npm run pack` and then `npm test`. Include the revised offline.js. For the content structure, sources, open checks and optional server see [the implementation record](PROGRESS.md) and [the private sync guide](server/README.md). The earlier README.txt describes a historic upload bundle only.
