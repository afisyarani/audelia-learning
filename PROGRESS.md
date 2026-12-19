# Learning World implementation record

## Included in this revision

The original 22 HTML activities and bookmarks are retained. The new daily experience, games, practice library, garden, adult panel and backup tools run from index.html. Standalone activities retain their own interactions. Profile-specific save keys are managed through world/classic.js. Original unprefixed localStorage entries are read only during a parent-initiated import.

| Library | Checked coverage |
| --- | --- |
| Themed home pathway | 12 themes, 36 weeks, 180 planned days |
| Mandarin | 244 vocabulary entries and 89 phrases with local MP3 speech, 100 stroke guides, 24 short books |
| Reading | 50 English stories and 50 BM stories from the earlier collection, 4 blending banks |
| Discovery | 50 offline flags, 24 adult-led investigations, 30 solvable robot grids |
| Maths | Four operations, 1–4 digits per operand, 5–20 questions, tables 2–12, guided practice, quizzes, history and printable sets |
| Faith | Illustrated 11-step wuduk, five solat sequences, picture recognition, seven surahs with 31 ayat in Arabic with Rumi and short Malay meanings |
| Family tools | Profiles, placement, four difficulty bands, assisted vs independent answers, review, observations, reports, print, backup and optional server |

## Curriculum map for home practice

These are proposed family activities. They have not been mapped to individual KPM standards or certified by a school. The [KPM KP2027 notice](https://www.moe.gov.my/dokumen-kurikulum-persekolahan-2027) distinguishes BM SJK materials and includes Mathematics and Alam dan Manusia. Check the [BPK Year 1 directory](https://bpk.moe.gov.my/kurikulum/kp2027/dokumen-kurikulum/sekolah-rendah/tahun-1) for current source documents before assigning standard codes.

| Weeks | Context | Demonstration | Evidence |
| --- | --- | --- | --- |
| 1–3 | Classroom | Follow a spoken direction and request help | Listening, recognition, family observation |
| 4–6 | Family | Describe a person and a feeling | Role play and family picture |
| 7–9 | Routines | Ask for water and sequence the morning | Commands and sequencing |
| 10–12 | Canteen | Ask the price and make an RM amount | Exact payment and role play |
| 13–15 | Shape and position | Describe where an object is | Spoken prompt and drawing |
| 16–18 | Neighbourhood | Give a route | Robot path and spoken directions |
| 19–21 | Animals | Sort habitats, compare groups | Habitat choices and graph |
| 22–24 | Plants and weather | Predict change | Family experiment and observations |
| 25–27 | Malaysia and beyond | Identify flags and places | Flag choices and map activity |
| 28–30 | Friendship | Retell, ask to join in, take turns | Short books and family task |
| 31–33 | Reasoning | Solve a shop or sharing problem | Independent answers and retry |
| 34–36 | First school day | Carry out a pretend school morning | Readiness checks and family observation |

## Content editing

- In world/course.js, the plan function maps a zero-based day to a theme, phrase, vocabulary entry, book and rotation. The first five days are curated. Themes use repeated practice, family tasks and a shared set of lesson templates. The programme is self-paced. There are no compulsory completion dates.
- world/bank.json stores words and phrases as [Hanzi, English, BM, visual cue, tone-marked pinyin], stories as [title, visual cue, text], and countries as [code, English, BM, Chinese, capital, continent]. Confirm new entries with a speaker before publishing. Keep existing ordering stable for bookmarks. Update coverage tests deliberately when extending a bank.
- The original arithmetic in world/course.js supports placement, saved reviews, the pencil lesson and general worksheets. The independent and daily maths sets use world/numbers.js and world/maths.js. First use suggests a difficulty based on the selected band, then uses saved settings until edited. A changed parent maths level resets the suggested settings for the next set. Fractions, graphs, sequences and reasoning remain available from the maths page.
- world/recitations.js pairs the seven surahs with Rumi and explanations. world/diagrams.js contains the original SVG drawings. world/faith.js renders the prayer, wuduk and reading guides. Family observations and picture practice are separate from academic scores.
- Scored items store the first attempt with the assistance flag. Reviewed items progress at 1, 3, 7, 14 and 30 days according to successful retrieval. Adult observation and practice events remain separate. Active time is an estimate accumulated during the current activity.
- The MP3 files are concatenated in world/media/class.bin and words.bin. Each paired JSON index maps an exact Hanzi string to byte offset and length. Keep a complete MP3 including its ID3 header for every entry. Regenerate offline.js after changes. The app never submits speech text to an external site itself.

## Assets and references

- Original red panda and seaside SVG illustrations. Local fonts are Fredoka, Nunito and Amiri Quran. Lucide icons and flag-icons artwork are bundled with [licence notices](world/NOTICES.txt).
- [Hanzi Writer](https://github.com/chanind/hanzi-writer) and [Hanzi Writer Data](https://github.com/chanind/hanzi-writer-data) supply locally loaded stroke outlines. Pinyin for new entries was generated with pinyin-pro and adjusted for selected phrases. Mandarin speech uses the Xiaobei voice of [Kokoro-82M](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX) and Misaki. Only generated audio is included.
- Quranic Arabic text comes from the [Tanzil Project](https://tanzil.net) via @muslims-community/quran. It is reproduced verbatim under its [text licence](https://tanzil.net/docs/Text_License). Selections are 1, 112, 113, 114, 108, 103 and 110. Retain source numbering and the first ayah of Al-Fatihah. No additional basmalah is inserted into other selections. For family prayer guidance see [JAKIM e-Muallaf](https://emuallaf.islam.gov.my/papar_maklumat.php?ID=23), Mufti Selangor on [niat wuduk](https://emusykil.muftiselangor.gov.my/index.php/site/jawapan?id=5741) and [rukun qawli](https://www.muftiselangor.gov.my/2026/04/20/109-taudhih-al-hukmi-hukum-berkaitan-rukun-qawli/), plus Aku Islam on [solat](https://akuislam.com/blog/ibadah/bacaan-dalam-solat/) and [wuduk](https://akuislam.com/blog/ibadah/cara-ambil-wudhu/). The prayer examples follow Malaysian Shafi‘i practice for someone praying alone. Rumi is an approximate pronunciation aid. The short Malay explanations are for guided learning. For recitation and meanings consult a teacher and [Smart Quran](https://www.islam.gov.my/ms/quran-hadith/smart-quran?tmpl=component).

## Verification and remaining work

- The Node tests cover selectable maths combinations, worked steps, scoring, tables, verse alignment, prayer sequences, data counts, MP3 boundaries, arithmetic, maze paths, review intervals, dates, migration, merging and an isolated local sync service. The service test checks origin and token rejection as well as two-client replay and deletion.
- The browser suites exercise the Day 3 sequence, hint flags, adult observations, offline reload, downloaded audio, tracing controls, flag rendering, profile switching, original save import and backup restore in a second context. Layout checks use 360, 390, 820 and 1180 pixel widths. Additional tests exercise all 22 original pages, robot movement, payment, word building, challenges, faith navigation, word search, profile persistence, offline maths rounds, picture matching, guided reading, retries and daily completion.
- Both Chromium and WebKit ran on Linux. Chromium used offline mode and the server was disabled. WebKit's simulated network switch interrupted navigation before service worker handling, so the offline test disabled the server directly. No physical phone or iPad has been tested.
- The classroom audio is synthetic. Native-speaker review, professional review of the original religious material and formal school alignment remain open. The interface is partially localised. Other read-aloud functions depend on installed voices. There is no bundled human recitation. The course installs as one pack. The optional server has been exercised locally only. The old HTML pages manage historical saves separately from new quiz evidence.
- Next device checks are to install to the Home Screen, wait for offline readiness, close the app, switch on airplane mode, reopen and play a whole lesson. Try a pencil on the writing grid, rotate during a quiz, verify pronunciation and test backup restore before changing devices. Test storage pressure and real HTTPS sync separately.
