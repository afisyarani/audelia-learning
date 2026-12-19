// Arabic Quran text stays in bank.json. These lines are reading aids and short
// explanations for family practice, indexed to the same surah and ayah numbers.
export const readings = {
  1: [
    [
      'Bismillāhir-raḥmānir-raḥīm',
      'Dengan nama Allah Yang Maha Pemurah lagi Maha Penyayang.',
    ],
    [
      'Al-ḥamdu lillāhi rabbil-‘ālamīn',
      'Segala pujian bagi Allah, Tuhan sekalian alam.',
    ],
    ['Ar-raḥmānir-raḥīm', 'Yang Maha Pemurah lagi Maha Penyayang.'],
    ['Māliki yaumid-dīn', 'Yang menguasai hari pembalasan.'],
    [
      'Iyyāka na‘budu wa iyyāka nasta‘īn',
      'Hanya kepada-Mu kami beribadat dan memohon pertolongan.',
    ],
    ['Ihdinaṣ-ṣirāṭal-mustaqīm', 'Bimbinglah kami ke jalan yang lurus.'],
    [
      'Ṣirāṭallażīna an‘amta ‘alaihim, ghairil-maghḍūbi ‘alaihim wa laḍ-ḍāllīn',
      'Jalan orang yang Engkau beri nikmat, bukan jalan mereka yang dimurkai atau yang sesat.',
    ],
  ],
  112: [
    ['Qul huwallāhu aḥad', 'Katakanlah bahawa Allah itu Esa.'],
    ['Allāhuṣ-ṣamad', 'Allah tempat semua makhluk memohon.'],
    ['Lam yalid wa lam yūlad', 'Dia tidak beranak dan tidak dilahirkan.'],
    [
      'Wa lam yakul lahū kufuwan aḥad',
      'Tiada sesuatu pun yang setara dengan-Nya.',
    ],
  ],
  113: [
    [
      'Qul a‘ūżu birabbil-falaq',
      'Katakanlah bahawa aku berlindung kepada Tuhan yang menerbitkan fajar.',
    ],
    ['Min syarri mā khalaq', 'Daripada kejahatan makhluk ciptaan-Nya.'],
    [
      'Wa min syarri ghāsiqin iżā waqab',
      'Daripada kejahatan malam apabila gelap.',
    ],
    [
      'Wa min syarrin-naffāṡāti fil-‘uqad',
      'Daripada kejahatan mereka yang meniup pada simpulan.',
    ],
    [
      'Wa min syarri ḥāsidin iżā ḥasad',
      'Daripada kejahatan pendengki apabila dia berdengki.',
    ],
  ],
  114: [
    [
      'Qul a‘ūżu birabbin-nās',
      'Katakanlah bahawa aku berlindung kepada Tuhan manusia.',
    ],
    ['Malikin-nās', 'Raja manusia.'],
    ['Ilāhin-nās', 'Tuhan yang disembah oleh manusia.'],
    [
      'Min syarril-waswāsil-khannās',
      'Daripada kejahatan pembisik yang berundur.',
    ],
    [
      'Allażī yuwaswisu fī ṣudūrin-nās',
      'Yang membisikkan kejahatan dalam hati manusia.',
    ],
    ['Minal-jinnati wan-nās', 'Daripada kalangan jin dan manusia.'],
  ],
  108: [
    [
      'Innā a‘ṭainākal-kauṡar',
      'Sesungguhnya Kami mengurniakan kepadamu nikmat yang melimpah.',
    ],
    [
      'Faṣalli lirabbika wanḥar',
      'Maka solatlah untuk Tuhanmu dan berkorbanlah.',
    ],
    [
      'Inna syāni’aka huwal-abtar',
      'Sesungguhnya orang yang membencimu itulah yang terputus daripada kebaikan.',
    ],
  ],
  103: [
    ['Wal-‘aṣr', 'Demi masa.'],
    ['Innal-insāna lafī khusr', 'Sesungguhnya manusia berada dalam kerugian.'],
    [
      'Illallażīna āmanū wa ‘amiluṣ-ṣāliḥāti wa tawāṣau bil-ḥaqqi wa tawāṣau biṣ-ṣabr',
      'Kecuali yang beriman, beramal soleh dan saling berpesan tentang kebenaran serta kesabaran.',
    ],
  ],
  110: [
    [
      'Iżā jā’a naṣrullāhi wal-fatḥ',
      'Apabila datang pertolongan Allah dan kemenangan.',
    ],
    [
      'Wa ra’aitan-nāsa yadkhulūna fī dīnillāhi afwājā',
      'Dan kamu melihat manusia memeluk agama Allah beramai-ramai.',
    ],
    [
      'Fasabbiḥ biḥamdi rabbika wastaghfirh, innahū kāna tawwābā',
      'Bertasbihlah sambil memuji Tuhanmu dan mohonlah ampun. Dia sentiasa menerima taubat.',
    ],
  ],
}
export const surahNames = {
  1: 'Al-Fatihah',
  112: 'Al-Ikhlas',
  113: 'Al-Falaq',
  114: 'An-Nas',
  108: 'Al-Kauthar',
  103: 'Al-‘Asr',
  110: 'An-Nasr',
}
export function verses(chapter) {
  return chapter[3].map((arabic, i) => [arabic, ...readings[chapter[0]][i]])
}
const bismillah = ['بِسْمِ اللَّهِ', 'Bismillāh', 'Dengan nama Allah.']
const takbir = ['اللَّهُ أَكْبَرُ', 'Allāhu akbar', 'Allah Maha Besar.']
const blessing = [
  'اللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ',
  'Allāhumma ṣalli ‘alā sayyidinā Muḥammad',
  'Ya Allah, limpahkan selawat kepada junjungan kami Nabi Muhammad.',
]
const tahiyat = [
  [
    'التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ',
    'At-taḥiyyātul-mubārakātuṣ-ṣalawātuṭ-ṭayyibātu lillāh',
    'Segala penghormatan, keberkatan, doa dan kebaikan adalah milik Allah.',
  ],
  [
    'السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
    'As-salāmu ‘alaika ayyuhan-nabiyyu wa raḥmatullāhi wa barakātuh',
    'Semoga kesejahteraan, rahmat dan keberkatan Allah meliputimu, wahai Nabi.',
  ],
  [
    'السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ',
    'As-salāmu ‘alainā wa ‘alā ‘ibādillāhiṣ-ṣāliḥīn',
    'Semoga kita dan semua hamba Allah yang soleh sejahtera.',
  ],
  [
    'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
    'Asyhadu allā ilāha illallāh, wa asyhadu anna Muḥammadar rasūlullāh',
    'Aku bersaksi bahawa hanya Allah yang berhak disembah dan Muhammad ialah utusan Allah.',
  ],
]
const selawat = [
  [
    'اللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِ سَيِّدِنَا مُحَمَّدٍ',
    'Allāhumma ṣalli ‘alā sayyidinā Muḥammadin wa ‘alā āli sayyidinā Muḥammad',
    'Ya Allah, limpahkan selawat kepada Nabi Muhammad dan keluarganya.',
  ],
  [
    'كَمَا صَلَّيْتَ عَلَى سَيِّدِنَا إِبْرَاهِيمَ وَعَلَى آلِ سَيِّدِنَا إِبْرَاهِيمَ',
    'Kamā ṣallaita ‘alā sayyidinā Ibrāhīma wa ‘alā āli sayyidinā Ibrāhīm',
    'Sebagaimana Engkau melimpahkan selawat kepada Nabi Ibrahim dan keluarganya.',
  ],
  [
    'وَبَارِكْ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِ سَيِّدِنَا مُحَمَّدٍ',
    'Wa bārik ‘alā sayyidinā Muḥammadin wa ‘alā āli sayyidinā Muḥammad',
    'Berkatilah Nabi Muhammad dan keluarganya.',
  ],
  [
    'كَمَا بَارَكْتَ عَلَى سَيِّدِنَا إِبْرَاهِيمَ وَعَلَى آلِ سَيِّدِنَا إِبْرَاهِيمَ',
    'Kamā bārakta ‘alā sayyidinā Ibrāhīma wa ‘alā āli sayyidinā Ibrāhīm',
    'Sebagaimana Engkau memberkati Nabi Ibrahim dan keluarganya.',
  ],
  [
    'فِي الْعَالَمِينَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
    'Fil-‘ālamīna innaka ḥamīdun majīd',
    'Di seluruh alam, Engkaulah Yang Maha Terpuji lagi Maha Mulia.',
  ],
]
const qunut = [
  [
    'اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ',
    'Allāhummahdinī fīman hadait',
    'Ya Allah, bimbinglah aku bersama mereka yang Engkau bimbing.',
  ],
  [
    'وَعَافِنِي فِيمَنْ عَافَيْتَ',
    'Wa ‘āfinī fīman ‘āfait',
    'Sejahterakanlah aku bersama mereka yang Engkau sejahterakan.',
  ],
  [
    'وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ',
    'Wa tawallanī fīman tawallait',
    'Peliharalah aku bersama mereka yang Engkau pelihara.',
  ],
  [
    'وَبَارِكْ لِي فِيمَا أَعْطَيْتَ',
    'Wa bārik lī fīmā a‘ṭait',
    'Berkatilah pemberian-Mu kepadaku.',
  ],
  [
    'وَقِنِي شَرَّ مَا قَضَيْتَ',
    'Wa qinī syarra mā qaḍait',
    'Lindungilah aku daripada keburukan yang Engkau tetapkan.',
  ],
  [
    'فَإِنَّكَ تَقْضِي وَلَا يُقْضَى عَلَيْكَ',
    'Fa’innaka taqḍī wa lā yuqḍā ‘alaik',
    'Engkaulah yang menetapkan dan tiada sesiapa menetapkan atas-Mu.',
  ],
  [
    'وَإِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ وَلَا يَعِزُّ مَنْ عَادَيْتَ',
    'Wa innahū lā yażillu man wālait, wa lā ya‘izzu man ‘ādait',
    'Yang Engkau lindungi tidak akan hina, dan musuh-Mu tidak akan mulia.',
  ],
  [
    'تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ',
    'Tabārakta rabbanā wa ta‘ālait',
    'Maha Berkat dan Maha Tinggi Engkau, wahai Tuhan kami.',
  ],
  [
    'فَلَكَ الْحَمْدُ عَلَى مَا قَضَيْتَ أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ',
    'Falakal-ḥamdu ‘alā mā qaḍait. Astaghfiruka wa atūbu ilaik',
    'Segala pujian bagi-Mu atas ketentuan-Mu. Aku mohon ampun dan bertaubat kepada-Mu.',
  ],
  [
    'وَصَلَّى اللَّهُ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ وَسَلَّمَ',
    'Wa ṣallallāhu ‘alā sayyidinā Muḥammadin wa ‘alā ālihi wa ṣaḥbihi wa sallam',
    'Semoga Allah memberi selawat dan salam kepada Nabi Muhammad, keluarga dan sahabat baginda.',
  ],
]
const iftitah = [
  [
    'اللَّهُ أَكْبَرُ كَبِيرًا وَالْحَمْدُ لِلَّهِ كَثِيرًا وَسُبْحَانَ اللَّهِ بُكْرَةً وَأَصِيلًا',
    'Allāhu akbaru kabīrā, wal-ḥamdu lillāhi kaṡīrā, wa subḥānallāhi bukratan wa aṣīlā',
    'Allah Maha Besar. Segala puji bagi Allah dan Maha Suci Allah pagi dan petang.',
  ],
  [
    'إِنِّي وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمَاوَاتِ وَالْأَرْضَ حَنِيفًا مُسْلِمًا وَمَا أَنَا مِنَ الْمُشْرِكِينَ',
    'Innī wajjahtu wajhiya lillażī faṭaras-samāwāti wal-arḍa ḥanīfan muslimā, wa mā ana minal-musyrikīn',
    'Aku menghadap Pencipta langit dan bumi dengan berserah diri tanpa menyekutukan-Nya.',
  ],
  [
    'إِنَّ صَلَاتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلَّهِ رَبِّ الْعَالَمِينَ',
    'Inna ṣalātī wa nusukī wa maḥyāya wa mamātī lillāhi rabbil-‘ālamīn',
    'Solat, ibadat, hidup dan matiku untuk Allah, Tuhan sekalian alam.',
  ],
  [
    'لَا شَرِيكَ لَهُ وَبِذَلِكَ أُمِرْتُ وَأَنَا مِنَ الْمُسْلِمِينَ',
    'Lā syarīka lahū wa biżālika umirtu wa ana minal-muslimīn',
    'Tiada sekutu bagi-Nya. Begitulah perintah-Nya kepadaku dan aku seorang Muslim.',
  ],
]
const row = (art, title, tag, action, lines = [], caption = '') => ({
  art,
  title,
  tag,
  action,
  lines,
  caption,
})
export const washing = [
  row(
    'tap',
    'Mulakan dengan Bismillah',
    'Sunat',
    'Gunakan air mutlak seperti air paip yang bersih. Buka paip sedikit sahaja.',
    [bismillah],
  ),
  row(
    'hands',
    'Basuh tangan',
    'Sunat',
    'Basuh seluruh kedua-dua tangan hingga pergelangan. Ratakan air di celah jari. Mulakan dengan kanan.',
  ),
  row(
    'mouth',
    'Berkumur',
    'Sunat',
    'Ambil sedikit air dengan tangan kanan. Kumur perlahan dan keluarkan air.',
  ),
  row(
    'nose',
    'Bersihkan hidung',
    'Sunat',
    'Masukkan sedikit air ke bahagian dalam hidung dengan tangan kanan. Hembus perlahan dengan bantuan tangan kiri.',
  ),
  row(
    'face',
    'Niat dan basuh muka',
    'Rukun 1 & 2',
    'Niat dalam hati ketika air mula membasahi muka. Basuh dari tempat biasa tumbuh rambut hingga bawah dagu, dari telinga ke telinga.',
    [
      [
        'نَوَيْتُ رَفْعَ الْحَدَثِ الْأَصْغَرِ لِلَّهِ تَعَالَى',
        'Nawaitu raf‘al-ḥadaṡil-aṣghari lillāhi ta‘ālā',
        'Aku berniat mengangkat hadas kecil kerana Allah Taala.',
      ],
    ],
    'Contoh lafaz untuk belajar. Niat dalam hati yang wajib.',
  ),
  row(
    'arm',
    'Basuh kedua-dua lengan',
    'Rukun 3',
    'Alirkan air dari hujung jari hingga meliputi siku. Basuh tangan kanan dan kemudian tangan kiri.',
  ),
  row(
    'head',
    'Sapu kepala',
    'Rukun 4',
    'Basahkan tangan. Sapu air pada sekurang-kurangnya sebahagian kepala. Sunat menyapu seluruh kepala.',
  ),
  row(
    'ear',
    'Sapu telinga',
    'Sunat',
    'Gunakan air baharu. Sapu bahagian luar dan lipatan kedua-dua telinga dengan lembut.',
  ),
  row(
    'foot',
    'Basuh kedua-dua kaki',
    'Rukun 5',
    'Basuh dari hujung jari hingga meliputi buku lali. Ratakan air pada tumit dan celah jari. Dahulukan kaki kanan.',
  ),
  row(
    'order',
    'Ikut tertib',
    'Rukun 6',
    'Buat semua rukun mengikut urutan. Semasa membasuh muka, niat dalam hati. Kemudian basuh tangan hingga siku, sapu kepala dan basuh kaki.',
  ),
  row(
    'dua',
    'Doa selepas wuduk',
    'Sunat',
    'Baca doa selepas selesai berwuduk.',
    [
      [
        'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
        'Asyhadu allā ilāha illallāhu waḥdahū lā syarīka lah',
        'Aku bersaksi bahawa hanya Allah yang berhak disembah. Dia Esa dan tiada sekutu bagi-Nya.',
      ],
      [
        'وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
        'Wa asyhadu anna Muḥammadan ‘abduhū wa rasūluh',
        'Aku bersaksi bahawa Muhammad ialah hamba dan utusan-Nya.',
      ],
      [
        'اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ',
        'Allāhummaj‘alnī minat-tawwābīn, waj‘alnī minal-mutaṭahhirīn',
        'Ya Allah, jadikan aku antara orang yang bertaubat dan menyucikan diri.',
      ],
    ],
  ),
]
export const prayers = [
  ['Subuh', 2, 'الصُّبْحِ', 'ṣ-ṣubḥi'],
  ['Zohor', 4, 'الظُّهْرِ', 'ẓ-ẓuhri'],
  ['Asar', 4, 'الْعَصْرِ', 'l-‘aṣri'],
  ['Maghrib', 3, 'الْمَغْرِبِ', 'l-maghribi'],
  ['Isyak', 4, 'الْعِشَاءِ', 'l-‘isyā’i'],
]
export function prayerPath(index, chapters) {
  const [name, total, ar, latin] = prayers[index]
  const num = { 2: 'رَكْعَتَيْنِ', 3: 'ثَلَاثَ رَكَعَاتٍ', 4: 'أَرْبَعَ رَكَعَاتٍ' }[total]
  const count = {
    2: 'rak‘ataini',
    3: 'ṡalāṡa raka‘ātin',
    4: 'arba‘a raka‘ātin',
  }[total]
  const chapter = (id) => verses(chapters.find((c) => c[0] === id))
  const seq = []
  function add(r, ...args) {
    seq.push({ r, ...row(...args) })
  }
  add(
    1,
    'stand',
    'Bersedia dan niat',
    'Persediaan',
    'Pastikan waktu solat sudah masuk. Berwuduk, tutup aurat dan berdiri menghadap kiblat jika mampu. Niat dalam hati bersama takbiratul ihram.',
    [
      [
        `أُصَلِّي فَرْضَ ${ar} ${num} لِلَّهِ تَعَالَى`,
        `Uṣallī farḍa${latin} ${count} lillāhi ta‘ālā`,
        `Sahaja aku solat fardu ${name} ${total} rakaat kerana Allah Taala.`,
      ],
    ],
    'Contoh lafaz untuk solat sendirian. Melafazkannya tidak wajib.',
  )
  add(
    1,
    'takbir',
    'Takbiratul ihram',
    'Rukun',
    'Niat dalam hati sambil menyebut takbir. Sunat mengangkat kedua-dua tangan.',
    [takbir],
  )
  add(
    1,
    'fold',
    'Doa iftitah',
    'Sunat',
    'Letakkan tangan kanan di atas tangan kiri. Baca perlahan-lahan.',
    iftitah,
  )
  for (let r = 1; r <= total; r++) {
    add(
      r,
      'fold',
      'Al-Fatihah',
      'Rukun',
      (r === 1 ? '' : 'Bangun dan berdiri tegak. ') +
        'Baca tujuh ayat, termasuk Bismillah. Sunat menyebut “Āmīn” selepas selesai.',
      chapter(1),
      'Baca mengikut urutan ayat.',
    )
    if (r <= 2) {
      const id = r === 1 ? 112 : 108
      add(
        r,
        'fold',
        'Surah ' + surahNames[id],
        'Sunat',
        'Ini satu contoh surah selepas Al-Fatihah. Mulakan dengan Bismillah.',
        [chapter(1)[0], ...chapter(id)],
        'Bismillah disertakan sebelum ayat pertama.',
      )
    }
    add(
      r,
      'bow',
      'Rukuk',
      'Rukun',
      'Tunduk, letakkan tangan di lutut dan ratakan belakang. Berhenti seketika dengan tenang.',
      [
        [
          'سُبْحَانَ رَبِّيَ الْعَظِيمِ وَبِحَمْدِهِ',
          'Subḥāna rabbiyal-‘aẓīmi wa biḥamdih',
          'Maha Suci Tuhanku Yang Maha Agung. Aku memuji-Nya.',
        ],
      ],
      'Tasbih sunat · 3 kali',
    )
    add(
      r,
      'stand',
      'Iktidal',
      'Rukun',
      'Bangun daripada rukuk. Berdiri tegak dan berhenti seketika.',
      [
        [
          'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ',
          'Sami‘allāhu liman ḥamidah',
          'Allah mendengar sesiapa yang memuji-Nya.',
        ],
        [
          'رَبَّنَا لَكَ الْحَمْدُ',
          'Rabbanā lakal-ḥamd',
          'Wahai Tuhan kami, bagi-Mu segala pujian.',
        ],
      ],
      'Bacaan sunat semasa bangun dan setelah berdiri.',
    )
    if (index === 0 && r === 2)
      add(
        r,
        'dua',
        'Doa qunut',
        'Sunat ab‘ad',
        'Baca ketika berdiri selepas iktidal rakaat kedua Subuh.',
        qunut,
        'Contoh bacaan ketika solat sendirian.',
      )
    const sujud = (n) =>
      add(
        r,
        'prostrate',
        'Sujud ' + n,
        'Rukun',
        'Letakkan dahi, dua tapak tangan, dua lutut dan jari kedua-dua kaki di atas sejadah. Berhenti seketika.',
        [
          [
            'سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ',
            'Subḥāna rabbiyal-a‘lā wa biḥamdih',
            'Maha Suci Tuhanku Yang Maha Tinggi. Aku memuji-Nya.',
          ],
        ],
        'Tasbih sunat · 3 kali',
      )
    sujud('pertama')
    add(
      r,
      'sit',
      'Duduk antara dua sujud',
      'Rukun',
      'Bangun dan duduk dengan tenang. Letakkan tangan di atas paha.',
      [
        [
          'رَبِّ اغْفِرْ لِي وَارْحَمْنِي وَاجْبُرْنِي وَارْفَعْنِي',
          'Rabbighfir lī warḥamnī wajburnī warfa‘nī',
          'Tuhanku, ampuni dan rahmati aku, cukupkan kekuranganku dan angkat darjatku.',
        ],
        [
          'وَارْزُقْنِي وَاهْدِنِي وَعَافِنِي وَاعْفُ عَنِّي',
          'Warzuqnī wahdinī wa ‘āfinī wa‘fu ‘annī',
          'Kurniakan rezeki, bimbing aku, beri aku kesejahteraan dan maafkan aku.',
        ],
      ],
      'Doa sunat',
    )
    sujud('kedua')
    if (r === 2 && total > 2)
      add(
        r,
        'tahiyat',
        'Tahiyat awal',
        'Sunat ab‘ad',
        'Duduk selepas sujud kedua. Selepas bacaan ini, bangun untuk rakaat ketiga.',
        [...tahiyat, blessing],
      )
    if (r === total) {
      add(
        r,
        'tahiyat',
        'Tahiyat akhir',
        'Rukun',
        'Duduk pada rakaat terakhir. Baca tahiyat dan teruskan dengan selawat.',
        tahiyat,
      )
      add(
        r,
        'tahiyat',
        'Selawat',
        'Rukun',
        'Terus duduk dan berselawat ke atas Nabi Muhammad SAW.',
        selawat,
        'Selawat ke atas Nabi ialah rukun. Ini contoh bacaan panjang.',
      )
      const salam = [
        'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ',
        'As-salāmu ‘alaikum wa raḥmatullāh',
        'Semoga kesejahteraan dan rahmat Allah meliputi kamu.',
      ]
      add(
        r,
        'right',
        'Salam pertama',
        'Rukun',
        'Beri salam. Sunat menoleh ke kanan ketika memberi salam.',
        [salam],
      )
      add(
        r,
        'left',
        'Salam kedua',
        'Sunat',
        'Beri salam sambil menoleh ke kiri. Pastikan semua rukun dilakukan dengan tertib.',
        [salam],
      )
    }
  }
  return seq
}
