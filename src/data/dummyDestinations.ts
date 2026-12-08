import { Destination } from '../types';

export const DUMMY_DESTINATIONS: Destination[] = [
  {
    id: 'borobudur-temple',
    name: 'Candi Borobudur',
    slug: 'candi-borobudur',
    category: 'Budaya',
    location: 'Magelang, Jawa Tengah',
    city: 'Magelang',
    province: 'Jawa Tengah',
    price: 50000,
    rating: 4.9,
    reviewCount: 14200,
    thumbnail: 'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1579294800821-694d95e86143?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1584810359583-96fc3448beaa?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Candi Borobudur adalah mahakarya arsitektur Buddha terbesar di dunia yang dibangun pada abad ke-8 dan ke-9 Masehi oleh Dinasti Syailendra. Terletak megah di lembah yang dikelilingi pegunungan Menoreh, candi ini memiliki 504 patung Buddha dan 2.672 panel relief yang sarat makna filosofis dan spiritual.',
    highlights: [
      'Situs Warisan Dunia UNESCO (World Heritage Site)',
      'Relief bersejarah terlengkap dan terbesar di dunia',
      'Pemandangan matahari terbit (Sunrise) legendaris',
      'Area taman asri yang luas untuk rekreasi keluarga'
    ],
    facilities: [
      'Area Parkir Luas',
      'Toilet & Mushola Bersih',
      'Pemandu Wisata Resmi (Tour Guide)',
      'Sentra Suvenir & Kuliner Khas',
      'Shuttle Mobil Listrik'
    ],
    operatingHours: '06.30 - 17.00 WIB',
    terms: [
      'Tiket berlaku untuk 1 kali masuk pada tanggal yang dipilih.',
      'Anak usia di bawah 3 tahun gratis masuk.',
      'Wajib menjaga kebersihan dan kesopanan pakaian di area pelataran candi.',
      'Naik ke monumen candi memerlukan tiket khusus dengan kuota terbatas per sesi.'
    ]
  },
  {
    id: 'gunung-bromo',
    name: 'Gunung Bromo',
    slug: 'gunung-bromo',
    category: 'Alam',
    location: 'Probolinggo & Pasuruan, Jawa Timur',
    city: 'Probolinggo',
    province: 'Jawa Timur',
    price: 35000,
    rating: 4.9,
    reviewCount: 18500,
    thumbnail: 'https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Gunung Bromo menyuguhkan panorama lautan pasir seluas 5.250 hektar dan kawah aktif yang terus mengepulkan asap belerang di kawasan Taman Nasional Bromo Tengger Semeru (TNBTS). Keindahan matahari terbit dari Puncak Penanjakan dengan latar belakang Gunung Batok dan Semeru menjadikannya salah satu destinasi terpopuler di Asia Tenggara.',
    highlights: [
      'Sunrise ikonik dari Penanjakan 1 & Bukit Cinta',
      'Hamparan Lautan Pasir Berbisik yang eksotis',
      'Pendakian tangga menuju bibir kawah aktif',
      'Sensasi naik Jeep 4x4 dan sewa kuda'
    ],
    facilities: [
      'Jeep 4x4 Rental Station',
      'Rest Area & Warung Hangat 24 Jam',
      'Penyewaan Kuda & Jaket Hangat',
      'Toilet Umum & Mushola'
    ],
    operatingHours: 'Buka 24 Jam (Disarankan 03.00 - 10.00 WIB)',
    terms: [
      'Suhu udara dapat mencapai 3°C - 10°C, gunakan pakaian tebal/jaket.',
      'Tiket masuk sudah mencakup asuransi resmi kawasan TNBTS.',
      'Dilarang membuang sampah sembarangan di area lautan pasir & kawah.'
    ]
  },
  {
    id: 'pantai-kelingking',
    name: 'Nusa Penida (Pantai Kelingking)',
    slug: 'nusa-penida-kelingking',
    category: 'Bahari',
    location: 'Nusa Penida, Klungkung, Bali',
    city: 'Klungkung',
    province: 'Bali',
    price: 25000,
    rating: 4.8,
    reviewCount: 9800,
    thumbnail: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Tebing karst berbentuk menyerupai dinosaurus T-Rex yang menjorok ke perairan laut pirus samudera Hindia. Pantai Kelingking adalah ikon magis Bali yang terkenal di mancanegara, menawarkan pemandangan spektakuler dari atas tebing maupun pantai pasir putih di bawahnya.',
    highlights: [
      'Spot foto tebing T-Rex berlatar laut biru jernih',
      'Pantai pasir putih tersembunyi yang eksotis',
      'Titik terbaik menikmati matahari terbenam (Sunset)',
      'Spot diving dan snorkeling ikan pari manta di sekitar pulau'
    ],
    facilities: [
      'Spot Foto & Pagar Pengaman Tebing',
      'Warung Minuman Kelapa Muda & Snack',
      'Area Parkir Sepeda Motor & Mobil',
      'Layanan Antar Jemput Fast Boat'
    ],
    operatingHours: '07.00 - 18.30 WITA',
    terms: [
      'Tiket retribusi kawasan wisata Nusa Penida.',
      'Jalur menuruni tebing cukup curam, pastikan kondisi fisik prima.',
      'Gunakan alas kaki yang nyaman dan anti-slip.'
    ]
  },
  {
    id: 'labuan-bajo-komodo',
    name: 'Taman Nasional Komodo & Labuan Bajo',
    slug: 'labuan-bajo-komodo',
    category: 'Petualangan',
    location: 'Manggarai Barat, Nusa Tenggara Timur',
    city: 'Manggarai Barat',
    province: 'Nusa Tenggara Timur',
    price: 150000,
    rating: 5.0,
    reviewCount: 7600,
    thumbnail: 'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Habitat asli kadal purba terbesar di dunia, Komodo Dragon (Varanus komodoensis). Kawasan ini mencakup Pulau Padar dengan tiga teluk berwarna unik, Pink Beach berpasir merah muda yang menawan, serta titik penyelaman kelas dunia dengan terumbu karang yang terjaga murni.',
    highlights: [
      'Trekking Pulau Padar dengan panorama spektakuler 3 teluk',
      'Melihat langsung Komodo didampingi ranger profesional',
      'Berenang & bersantai di Pink Beach yang langka',
      'Snorkeling bersama Manta Ray di Manta Point'
    ],
    facilities: [
      'Pemandu Ranger Taman Nasional',
      'Dermaga Kapal Wisata / Pinisi',
      'Pos Informasi & Pusat Konservasi',
      'Posko Kesehatan Darurat'
    ],
    operatingHours: '06.00 - 17.00 WITA',
    terms: [
      'Pengunjung wajib selalu mengikuti arahan ranger pemandu.',
      'Dilarang memberi makan satwa liar dan menyentuh karang.',
      'Tiket masuk mencakup retribusi konservasi lingkungan.'
    ]
  },
  {
    id: 'danau-toba-samosir',
    name: 'Danau Toba & Pulau Samosir',
    slug: 'danau-toba-samosir',
    category: 'Alam',
    location: 'Samosir, Sumatera Utara',
    city: 'Samosir',
    province: 'Sumatera Utara',
    price: 30000,
    rating: 4.8,
    reviewCount: 6300,
    thumbnail: 'https://images.unsplash.com/photo-1571401835393-8c5f35328320?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1571401835393-8c5f35328320?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Danau vulkanik terbesar di dunia yang terbentuk dari letusan supervolcano puluhan ribu tahun silam. Di tengahnya bertengger Pulau Samosir yang kaya akan warisan budaya suku Batak, rumah adat Bolon, tarian Sigale-gale, serta udara sejuk pegunungan yang menenangkan.',
    highlights: [
      'Eksplorasi Desa Adat Batak Tomok & Huta Siallagan',
      'Wisata sejarah batu kursi persidangan Raja Siallagan',
      'Pertunjukan tari tradisional boneka Sigale-gale',
      'Pemandangan bukit Holbung dan Tele yang memukau'
    ],
    facilities: [
      'Dermaga Kapal Feri Penyeberangan',
      'Penginapan Tepi Danau (Resort & Homestay)',
      'Restoran Kuliner Khas Danau Toba',
      'Sewa Sepeda & Motor Keliling Pulau'
    ],
    operatingHours: 'Buka Setiap Hari (07.00 - 19.00 WIB)',
    terms: [
      'Tiket masuk objek wisata budaya Tomok & Huta Siallagan.',
      'Hormati adat istiadat dan tata krama masyarakat setempat.'
    ]
  },
  {
    id: 'jatim-park-3',
    name: 'Jatim Park 3 (Dino Park & Legend Stars)',
    slug: 'jatim-park-3',
    category: 'Rekreasi',
    location: 'Kota Batu, Malang, Jawa Timur',
    city: 'Kota Batu',
    province: 'Jawa Timur',
    price: 110000,
    rating: 4.7,
    reviewCount: 11200,
    thumbnail: 'https://images.unsplash.com/photo-1513889961551-628c1e5e2ee9?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1513889961551-628c1e5e2ee9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Taman hiburan edukatif modern bertaraf internasional di kawasan sejuk Kota Batu. Mengusung wahana utama Dino Park dengan animatronik dinosaurus seukuran aslinya, The Legend Stars Park dengan replika istana dunia, dan galeri teknologi interaktif yang sangat disukai anak-anak maupun keluarga.',
    highlights: [
      'Kereta jelajah 5 zaman dinosaurus beranimatronik',
      'Replika Istana Buckingham, Forbidden City, & Rumah Tradisional Jepang',
      'Patung lilin tokoh-tokoh dunia dan selebritas kenamaan',
      'Wahana virtual reality dan teknologi interaktif modern'
    ],
    facilities: [
      'Food Court Indoor & Restoran Tematik',
      'Loker Penitipan Barang & Stroller Rental',
      'Nursery Room & Ruang Medis',
      'Parkir Bertingkat Luas'
    ],
    operatingHours: '11.00 - 20.00 WIB',
    terms: [
      'Tiket terusan reguler masuk Dino Park dan The Legend Stars.',
      'Anak dengan tinggi badan di atas 85 cm dikenakan tiket penuh.',
      'Dilarang membawa makanan dan minuman dari luar ke dalam area wahana.'
    ]
  },
  {
    id: 'raja-ampat-pianemo',
    name: 'Kepulauan Raja Ampat (Pianemo)',
    slug: 'raja-ampat-pianemo',
    category: 'Bahari',
    location: 'Raja Ampat, Papua Barat Daya',
    city: 'Waisai',
    province: 'Papua Barat Daya',
    price: 250000,
    rating: 5.0,
    reviewCount: 4500,
    thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Surga bahari paling kaya akan keanekaragaman hayati laut di bumi. Gugusan bukit karst karst Pianemo yang menjulang di atas air laut hijau zamrud merupakan pemandangan mahakarya alam yang wajib dikunjungi seumur hidup.',
    highlights: [
      'Viewpoint Pianemo dengan tangga kayu terawat rapi',
      'Danau bintang laut Telaga Bintang (Star Lagoon)',
      'Titik snorkeling terumbu karang terindah dunia',
      'Kearifan lokal desa wisata Sawinggrai & Arborek'
    ],
    facilities: [
      'Dermaga Apung Kayu',
      'Shelter Istirahat di Puncak Gardu Pandang',
      'Pemandu Lokal Berlisensi',
      'Pusat Kerajinan Mutiara & Noken Papua'
    ],
    operatingHours: '06.00 - 18.00 WIT',
    terms: [
      'Tiket retribusi resmi Kawasan Konservasi Perairan Daerah (KKPD).',
      'Dilarang keras menyentuh karang atau mengambil biota laut apapun.',
      'Gunakan tabir surya aman karang (reef-safe sunscreen).'
    ]
  },
  {
    id: 'taman-sari-jogja',
    name: 'Taman Sari & Keraton Yogyakarta',
    slug: 'taman-sari-jogja',
    category: 'Budaya',
    location: 'Kota Yogyakarta, D.I. Yogyakarta',
    city: 'Yogyakarta',
    province: 'D.I. Yogyakarta',
    price: 20000,
    rating: 4.7,
    reviewCount: 16800,
    thumbnail: 'https://images.unsplash.com/photo-1579294800821-694d95e86143?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1579294800821-694d95e86143?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1681292173848-b6ff0d4a7594?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Situs bekas taman kerajaan atau pesanggrahan Keraton Ngayogyakarta Hadiningrat yang dibangun pada masa Sultan Hamengkubuwono I. Terkenal dengan kolam pemandian kuno Umbul Pasiraman dan masjid bawah tanah Sumur Gumuling dengan arsitektur tangga melingkar yang fotogenik.',
    highlights: [
      'Kompleks pemandian permaisuri Umbul Pasiraman',
      'Masjid bawah tanah bersejarah Sumur Gumuling',
      'Lorong bawah tanah rahasia peninggalan Mataram',
      'Bersebelahan dengan perkampungan pengrajin batik cyber'
    ],
    facilities: [
      'Jasa Pemandu Sejarah Lokal',
      'Spot Foto Bersejarah Berizin',
      'Toko Batik & Cenderamata Keraton',
      'Akses Jalan Kaki Strategis dekat Malioboro'
    ],
    operatingHours: '09.00 - 15.00 WIB',
    terms: [
      'Tiket masuk sudah termasuk akses ke seluruh kompleks Taman Sari.',
      'Izin kamera profesional/drone dikenakan retribusi tambahan di loket.',
      'Wajib menjaga ketenangan di area masjid bawah tanah.'
    ]
  },
  {
    id: 'candi-prambanan',
    name: 'Candi Prambanan',
    slug: 'candi-prambanan',
    category: 'Budaya',
    location: 'Sleman, D.I. Yogyakarta & Klaten, Jawa Tengah',
    city: 'Sleman',
    province: 'D.I. Yogyakarta',
    price: 50000,
    rating: 4.9,
    reviewCount: 15300,
    thumbnail: 'https://images.unsplash.com/photo-1597133541155-8f2f9da143a6?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1597133541155-8f2f9da143a6?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1578469550956-0e16b69c6a3d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1651890044379-9c08a4aa50fe?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Candi Prambanan adalah kompleks candi Hindu terluas dan termegah di Indonesia yang didirikan pada abad ke-9 masehi. Dipersembahkan untuk Trimurti (Brahma, Wisnu, Siwa), candi utama Siwa menjulang setinggi 47 meter dengan pahatan relief kisah epos Ramayana dan Krishnayana yang memukau.',
    highlights: [
      'Situs Warisan Dunia UNESCO dengan arsitektur puncak menjulang tinggi',
      'Candi Siwa, Brahma, dan Wisnu yang megah',
      'Panggung pertunjukan tari Sendratari Ramayana Prambanan',
      'Museum purbakala dan taman rusa yang asri'
    ],
    facilities: [
      'Area Parkir Terpadu Luas',
      'Pemandu Wisata Multibahasa',
      'Restoran & Pusat Oleh-oleh',
      'Mobil Shuttle Listrik',
      'Toilet & Mushola Bersih'
    ],
    operatingHours: '06.30 - 17.00 WIB',
    terms: [
      'Tiket berlaku untuk 1 kali kunjungan pada tanggal yang dipilih.',
      'Wajib mengenakan kain selendang batik resmi di area pelataran utama.',
      'Dilarang memanjat batuan candi dan merokok di zona suci.'
    ]
  },
  {
    id: 'kawah-ijen',
    name: 'Kawah Ijen & Blue Fire',
    slug: 'kawah-ijen',
    category: 'Alam',
    location: 'Banyuwangi & Bondowoso, Jawa Timur',
    city: 'Banyuwangi',
    province: 'Jawa Timur',
    price: 30000,
    rating: 4.9,
    reviewCount: 12400,
    thumbnail: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Kawah Ijen menyajikan fenomena alam langka dunia berupa api biru abadi (Blue Fire) yang hanya ada dua di bumi. Berada di ketinggian 2.386 mdpl, danau kawah asam berwarna toska dengan pemandangan sunrise memukau serta aktivitas penambang belerang tradisional menjadikannya destinasi ekspedisi kelas dunia.',
    highlights: [
      'Fenomena langka Blue Fire (Api Biru) di dasar kawah',
      'Danau kawah asam terbesar di dunia dengan warna toska eksotis',
      'Pemandangan matahari terbit dari puncak Gunung Ijen',
      'Jalur pendakian sepanjang 3 km dengan pemandangan pegunungan'
    ],
    facilities: [
      'Pos Pendakian Paltuding & Rest Area',
      'Penyewaan Masker Gas Respirator',
      'Jasa Troli Taksi Gunung Tradisional',
      'Warung Logistik Hangat 24 Jam',
      'Pemandu Lokal Berpengalaman'
    ],
    operatingHours: '02.00 - 12.00 WIB (Disarankan mulai mendaki 02.00 WIB)',
    terms: [
      'Wajib menggunakan masker respirator gas belerang saat menuruni kawah.',
      'Pastikan kondisi fisik sehat dan tidak memiliki riwayat asma akut.',
      'Tiket sudah termasuk asuransi resmi kawasan BKSDA Jawa Timur.'
    ]
  },
  {
    id: 'taman-nasional-bunaken',
    name: 'Taman Nasional Bunaken',
    slug: 'taman-nasional-bunaken',
    category: 'Bahari',
    location: 'Teluk Manado, Sulawesi Utara',
    city: 'Manado',
    province: 'Sulawesi Utara',
    price: 50000,
    rating: 4.9,
    reviewCount: 8100,
    thumbnail: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Taman Nasional Bunaken merupakan surga keanekaragaman hayati laut di jantung Segitiga Karang Dunia. Memiliki dinding terumbu karang vertikal bawah laut sedalam 25-50 meter dengan ribuan spesies ikan tropis, penyu sisik raksasa, dan terumbu karang warna-warni yang jernih.',
    highlights: [
      'Spot diving & snorkeling tebing karang vertikal kelas dunia',
      'Habitat kawanan penyu laut hijau dan lumba-lumba liar',
      'Tur kapal katamaran berlambung kaca (Glass Bottom Boat)',
      'Wisata kuliner pesisir khas Manado di Pulau Bunaken'
    ],
    facilities: [
      'Dermaga Penyeberangan Speedboat Marina',
      'Pusat Penyewaan Alat Snorkeling & Diving',
      'Pemandu Selam Berlisensi PADI / SSI',
      'Penginapan Dive Resort & Homestay'
    ],
    operatingHours: '07.00 - 17.30 WITA',
    terms: [
      'Tiket retribusi resmi konservasi Taman Nasional Bunaken.',
      'Dilarang menginjak karang dan menggunakan bahan kimia berbahaya.',
      'Gunakan jaket pelampung bagi pengunjung yang belum mahir berenang.'
    ]
  },
  {
    id: 'desa-penglipuran',
    name: 'Desa Adat Penglipuran',
    slug: 'desa-penglipuran',
    category: 'Budaya',
    location: 'Bangli, Bali',
    city: 'Bangli',
    province: 'Bali',
    price: 25000,
    rating: 4.8,
    reviewCount: 13900,
    thumbnail: 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Desa Adat Penglipuran diakui sebagai salah satu desa terbersih di dunia oleh UNESCO dan Green Destinations. Menjaga arsitektur tradisional Bali kuno berorientasi Tri Hita Karana dengan gerbang angkul-angkul seragam, jalanan batu bebas kendaraan bermotor, dan hutan bambu sakral seluas 45 hektar.',
    highlights: [
      'Tata ruang desa tradisional Bali yang asri dan bebas polusi',
      'Jalur jalan kaki berhiaskan tanaman bunga tropis yang rapi',
      'Hutan bambu sakral seluas puluhan hektar yang sejuk',
      'Mencicipi minuman herbal tradisional khas loloh cemcem'
    ],
    facilities: [
      'Area Parkir Wisata Teratur',
      'Balai Desa & Pusat Informasi Turis',
      'Warung Kerajinan Bambu & Kuliner Tradisional',
      'Toilet & Fasilitas Ramah Disabilitas'
    ],
    operatingHours: '08.00 - 18.00 WITA',
    terms: [
      'Kendaraan bermotor dilarang masuk ke jalan utama desa.',
      'Jaga kebersihan lingkungan dan tidak membuang sampah sembarangan.',
      'Berpakaian sopan saat memasuki pekarangan rumah warga.'
    ]
  },
  {
    id: 'taman-mini-indonesia-indah',
    name: 'Taman Mini Indonesia Indah (TMII)',
    slug: 'taman-mini-indonesia-indah',
    category: 'Rekreasi',
    location: 'Jakarta Timur, DKI Jakarta',
    city: 'Jakarta Timur',
    province: 'DKI Jakarta',
    price: 25000,
    rating: 4.7,
    reviewCount: 22100,
    thumbnail: 'https://images.unsplash.com/photo-1665772352497-da21adf51b77?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1665772352497-da21adf51b77?auto=format&fit=crop&w=1200&q=80',
      'https://plus.unsplash.com/premium_photo-1733306515774-3953f534844a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1754901495532-5852608d4039?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Wajah baru Taman Mini Indonesia Indah (TMII) hadir sebagai taman budaya modern berkonsep hijau, cerdas, dan inklusif. Menampilkan anjungan rumah adat dari seluruh provinsi Indonesia, danau dengan miniatur kepulauan nusantara, kereta gantung aeromodeling, serta museum interaktif.',
    highlights: [
      'Danau Archipelago dengan pertunjukan air mancur menari (Dancing Fountain)',
      'Anjungan rumah adat 38 provinsi di Indonesia',
      'Kereta gantung panorama keliling seluruh area TMII',
      'Museum Pusaka, Museum Komodo, dan Taman Burung kelas dunia'
    ],
    facilities: [
      'Shuttle Bus Listrik Gratis Keliling Kawasan',
      'Penyewaan Sepeda & Skuter Listrik',
      'Kawasan Pedestrian Ramah Pejalan Kaki',
      'Sentra Kuliner Nusantara & Kafe Tematik',
      'Mushola & Toilet Ramah Difabel'
    ],
    operatingHours: '06.00 - 20.00 WIB',
    terms: [
      'Tiket masuk mencakup akses gerbang utama TMII.',
      'Kendaraan pribadi wajib diparkir di gedung parkir terpadu.',
      'Beberapa museum dan wahana kereta gantung memiliki tiket wahana terpisah.'
    ]
  },
  {
    id: 'gunung-rinjani',
    name: 'Taman Nasional Gunung Rinjani',
    slug: 'gunung-rinjani',
    category: 'Petualangan',
    location: 'Lombok Timur & Lombok Utara, Nusa Tenggara Barat',
    city: 'Lombok Timur',
    province: 'Nusa Tenggara Barat',
    price: 35000,
    rating: 5.0,
    reviewCount: 9200,
    thumbnail: 'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Gunung berapi megah berketinggian 3.726 mdpl yang menjadi puncak impian pendaki nusantara dan mancanegara. Menyuguhkan panorama magis kaldera danau Segara Anak berair biru kehijauan, anak gunung api Gunung Barujari yang aktif, dan sumber air panas belerang alami Aik Kalak.',
    highlights: [
      'Danau kawah Segara Anak di ketinggian 2.000 mdpl',
      'Puncak Rinjani 3.726 mdpl dengan pemandangan 3 Gili dan Gunung Agung',
      'Mata air panas alami penyegar tubuh Aik Kalak',
      'Padang savana luas di jalur pendakian Sembalun'
    ],
    facilities: [
      'Pos Pendaftaran Simaksi e-Rinjani',
      'Jasa Porter & Guide Berlisensi APGI',
      'Shelter Darurat & Pos Keamanan Hutan',
      'Penyewaan Alat Tenda & Porter'
    ],
    operatingHours: 'Pendaftaran Jalur: 07.00 - 15.00 WITA',
    terms: [
      'Wajib membawa surat keterangan sehat dari dokter.',
      'Wajib membawa kembali seluruh sampah (Zero Waste Management).',
      'Pendakian wajib didampingi pemandu/guide lokal resmi.'
    ]
  },
  {
    id: 'tana-toraja',
    name: 'Tana Toraja (Kete Kesu & Londa)',
    slug: 'tana-toraja',
    category: 'Budaya',
    location: 'Tana Toraja & Toraja Utara, Sulawesi Selatan',
    city: 'Makale',
    province: 'Sulawesi Selatan',
    price: 30000,
    rating: 4.8,
    reviewCount: 7800,
    thumbnail: 'https://images.unsplash.com/photo-1590523741831-ab7e8b8f9c7f?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1590523741831-ab7e8b8f9c7f?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1619238445475-4742e8c8ebd3?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Kawasan dataran tinggi Sulawesi Selatan yang memelihara tradisi pemakaman megalitikum tertua di dunia. Desa Kete Kesu memukau dengan deretan lumbung padi dan rumah adat Tongkonan beratap menyerupai perahu, sementara goa tebing Londa menyimpan peti jenazah gantung dan patung kayu tau-tau bersejarah.',
    highlights: [
      'Kompleks desa adat purba Kete Kesu berusia lebih dari 400 tahun',
      'Makam tebing batu kapur dan peti gantung Londa',
      'Patung kayu leluhur (Tau-tau) dengan ekspresi sakral',
      'Hamparan persawahan bertingkat terasering dan kebun kopi arabika Toraja'
    ],
    facilities: [
      'Pemandu Budaya Lokal Toraja',
      'Penyewaan Lampu Petromaks Eksplorasi Goa',
      'Kedai Kopi Asli Toraja Arabika',
      'Sentra Suvenir Ukiran Kayu Khas'
    ],
    operatingHours: '08.00 - 17.30 WITA',
    terms: [
      'Hormati situs pemakaman adat dan dilarang menyentuh tulang belulang leluhur.',
      'Gunakan pakaian sopan saat berada di kawasan desa adat.',
      'Izin pengambilan foto wajib memperhatikan etika adat setempat.'
    ]
  },
  {
    id: 'taman-safari-bogor',
    name: 'Taman Safari Indonesia Cisarua',
    slug: 'taman-safari-bogor',
    category: 'Rekreasi',
    location: 'Cisarua, Puncak, Bogor, Jawa Barat',
    city: 'Bogor',
    province: 'Jawa Barat',
    price: 225000,
    rating: 4.8,
    reviewCount: 26500,
    thumbnail: 'https://images.unsplash.com/photo-1534567153574-2b12153a87f0?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1534567153574-2b12153a87f0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Taman konservasi satwa liar bertaraf dunia seluas 170 hektar di kaki Gunung Gede Pangrango. Menawarkan pengalaman Safari Journey menjelajah habitat satwa bebas dari dalam mobil, Istana Panda Raksasa (Cai Tao & Hu Chun), wahana permainan edukatif, serta pertunjukan satwa spektakuler.',
    highlights: [
      'Safari Journey melihat satwa dari 5 benua berinteraksi bebas',
      'Istana Panda Raksasa Indonesia dengan arsitektur oriental di puncak pegunungan',
      '9 pertunjukan edukasi satwa termasuk Dolphin Show & Cowboy Show',
      'Wahana Baby Zoo dan interaksi memberi makan satwa jinak'
    ],
    facilities: [
      'Kereta Wisata Keliling Kawasan Safari',
      'Restoran Tematik Safari Rimba & Food Court Luas',
      'Hotel & Caravan Camping Ground',
      'Mushola, Ruang Laktasi, & Klinik Medis'
    ],
    operatingHours: '08.30 - 17.00 WIB (Sabtu-Minggu buka mulai 08.00 WIB)',
    terms: [
      'Tiket terusan mencakup Safari Journey, Istana Panda, dan pertunjukan satwa.',
      'Dilarang membuka kaca mobil atau memberi makan satwa di zona karnivora.',
      'Ikuti seluruh instruksi keamanan petugas patroli safari.'
    ]
  },
  {
    id: 'tanjung-puting',
    name: 'Taman Nasional Tanjung Puting',
    slug: 'tanjung-puting',
    category: 'Petualangan',
    location: 'Kotawaringin Barat, Kalimantan Tengah',
    city: 'Pangkalan Bun',
    province: 'Kalimantan Tengah',
    price: 120000,
    rating: 5.0,
    reviewCount: 5200,
    thumbnail: 'https://images.unsplash.com/photo-1540573133985-87b6da6d54a9?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1540573133985-87b6da6d54a9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Pusat konservasi dan rehabilitasi orangutan liar (Pongo pygmaeus) terbesar di dunia. Wisatawan diajak berlayar menyusuri Sungai Sekonyer menggunakan kapal kayu tradisional klotok menembus hutan hujan tropis Kalimantan menuju pusat feeding Camp Leakey, Pondok Tanggui, dan Tanjung Harapan.',
    highlights: [
      'Menyaksikan orangutan liar di habitat alaminya di Camp Leakey',
      'Pengalaman menginap di kapal kayu tradisional klotok di atas sungai',
      'Pemandangan ribuan kunang-kunang di pohon nipah saat malam hari',
      'Habitat bekantan, buaya muara, dan ratusan jenis burung endemik'
    ],
    facilities: [
      'Kapal Klotok Wisata Lengkap dengan Tempat Tidur & Dapur',
      'Pemandu Ranger Taman Nasional Berpengalaman',
      'Dermaga Tambat & Pos Jaga Konservasi',
      'Pusat Informasi Biologi & Riset Orangutan'
    ],
    operatingHours: '06.30 - 17.30 WIB',
    terms: [
      'Tiket resmi izin masuk kawasan konservasi (SIMAKSI) Balai TN Tanjung Puting.',
      'Jaga jarak minimal 5 meter dari orangutan liar.',
      'Dilarang merokok dan membawa plastik sekali pakai ke dalam hutan.'
    ]
  },
  {
    id: 'gili-trawangan',
    name: 'Gili Trawangan, Meno & Air',
    slug: 'gili-trawangan',
    category: 'Bahari',
    location: 'Lombok Utara, Nusa Tenggara Barat',
    city: 'Lombok Utara',
    province: 'Nusa Tenggara Barat',
    price: 20000,
    rating: 4.8,
    reviewCount: 14700,
    thumbnail: 'https://images.unsplash.com/photo-1573949703996-05bbd87fb0fe?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1573949703996-05bbd87fb0fe?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Trilogia tiga pulau tropis eksotis di lepas pantai barat laut Lombok. Terkenal sebagai pulau bebas polusi kendaraan bermotor di mana transportasi hanya menggunakan sepeda dan kereta kuda cidomo. Menawarkan spot snorkeling penyu laut di Turtle Point dan patung bawah laut Nest karya Jason deCaires Taylor.',
    highlights: [
      'Berenang bersama penyu laut liar di Turtle Point Gili Meno',
      'Instalasi seni patung lingkaran bawah air Nest di kedalaman 4 meter',
      'Pemandangan matahari terbenam dengan latar siluet Gunung Agung Bali',
      'Suasana santai bersepeda mengelilingi pulau pasir putih'
    ],
    facilities: [
      'Dermaga Fast Boat & Perahu Publik',
      'Penyewaan Sepeda & Transportasi Cidomo',
      'Pusat Kursus Selam Bersertifikasi Internasional',
      'Kafe Tepi Pantai & Resor Ramah Lingkungan'
    ],
    operatingHours: 'Buka 24 Jam (Operasional Penyeberangan: 07.00 - 17.00 WITA)',
    terms: [
      'Tiket retribusi kawasan pariwisata kepulauan Gili.',
      'Dilarang membawa atau mengoperasikan kendaraan bermotor di pulau.',
      'Gunakan jaket pelampung dan dilarang menyentuh penyu laut saat berenang.'
    ]
  },
  {
    id: 'goa-jomblang',
    name: 'Goa Jomblang & Cahaya Surga',
    slug: 'goa-jomblang',
    category: 'Petualangan',
    location: 'Semanu, Gunungkidul, D.I. Yogyakarta',
    city: 'Gunungkidul',
    province: 'D.I. Yogyakarta',
    price: 175000,
    rating: 4.9,
    reviewCount: 6100,
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1628047563315-d1e8b8d222b9?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Goa vertikal jenis collapse doline yang terbentuk akibat amblesnya tanah ribuan tahun lalu. Pengunjung diturunkan menggunakan teknik Single Rope Technique (SRT) sedalam 60 meter menuju dasar goa yang menyimpan hutan purba, lalu menyusuri lorong bawah tanah sepanjang 300 meter untuk menyaksikan fenomena cahaya surga (Ray of Light) di Luweng Grubug.',
    highlights: [
      'Sensasi turun gua vertikal sedalam 60 meter dengan pengaman profesional',
      'Fenomena pendaran cahaya surga (Ray of Light) di Luweng Grubug pada pukul 10.00 - 12.00 WIB',
      'Hutan purba dengan vegetasi tanaman langka di dasar gua',
      'Aliran sungai bawah tanah yang gemuruh dan memukau'
    ],
    facilities: [
      'Peralatan Caving Standar Internasional (Harness, Helm, Boot)',
      'Instruktur SRT & Pemandu Gua Profesional',
      'Ruang Bilas Bersih & Loker Barang',
      'Makan Siang Nasi Kotak Tradisional Khas Gunungkidul'
    ],
    operatingHours: '08.00 - 13.00 WIB (Waktu terbaik masuk 09.30 WIB)',
    terms: [
      'Kuota masuk dibatasi maksimal 80 orang per hari demi keselamatan.',
      'Gunakan pakaian ganti dan kaos kaki cadangan karena medan berlumpur.',
      'Tidak disarankan untuk pengunjung dengan riwayat fobia ketinggian ekstrem.'
    ]
  },
  {
    id: 'taman-nasional-wakatobi',
    name: 'Taman Nasional Wakatobi',
    slug: 'taman-nasional-wakatobi',
    category: 'Bahari',
    location: 'Wakatobi, Sulawesi Tenggara',
    city: 'Wangi-Wangi',
    province: 'Sulawesi Tenggara',
    price: 80000,
    rating: 5.0,
    reviewCount: 4100,
    thumbnail: 'https://images.unsplash.com/photo-1637308109237-4ea1a7dd22f5?auto=format&fit=crop&w=1000&q=80',
    images: [
      'https://images.unsplash.com/photo-1637308109237-4ea1a7dd22f5?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1718357168199-be088ac7825d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1631255202475-4011d3cc4837?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Akronim dari empat pulau utama: Wangi-wangi, Kaledupa, Tomia, dan Binongko. Menjadi cagar biosfer dunia UNESCO dengan 750 dari 850 spesies terumbu karang dunia, atol karang terpanjang di Asia Tenggara (Kaledupa Reef), serta habitat suku Bajo yang mendiami desa apung tradisional di atas laut.',
    highlights: [
      'Penyelaman terumbu karang murni di titik penyelaman Mari Mabuk & House Reef',
      'Perjumpaan dengan kawanan lumba-lumba liar di perairan Wangi-Wangi saat pagi',
      'Kunjungan budaya ke perkampungan suku Bajo Mola yang hidup di atas laut',
      'Panorama matahari terbenam spektakuler dari Puncak Tomia'
    ],
    facilities: [
      'Pusat Informasi Konservasi Balai Taman Nasional Wakatobi',
      'Kapal Wisata Dive Boat & Speedboat Antar Pulau',
      'Pemandu Selam & Ranger Maritim Terverifikasi',
      'Homestay Pesisir & Penginapan Eco-Resort'
    ],
    operatingHours: '07.00 - 18.00 WITA',
    terms: [
      'Tiket retribusi resmi Kawasan Konservasi Perairan Nasional (KKPN).',
      'Dilarang melakukan aktivitas penangkapan ikan tanpa izin dan merusak karang.',
      'Hormati adat dan budaya suku Bajo saat berkunjung ke perkampungan apung.'
    ]
  }
];
