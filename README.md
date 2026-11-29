# LIFE AI — shaxsiy rivojlanish yordamchisi

Bu loyiha **birinchi ishlaydigan mahalliy MVP**. U foydalanuvchining kundaligi, maqsadlari, vazifalari, xotirasi va suhbatlarini shu kompyuterdagi bazada saqlaydi. Dasturda namunaviy yozuvlar yo‘q. Internetga joylangan yoki qurilmalararo sinxronlash tayyor deb hisoblamang.

## 1. Windowsda ishga tushirish

1. [Node.js](https://nodejs.org/) 22.13 yoki undan yangisini o‘rnating. Ushbu loyiha Node.js 24 bilan tekshirilgan.
2. Loyiha papkasidagi **BOSHLASH.bat** faylini oching. Qora oynani yopmang: u serverni ishlab turishini ta’minlaydi.
3. Brauzer avtomatik ochilmasa, `http://127.0.0.1:3000` manziliga kiring.
4. Ism, email va kamida 8 belgili parol bilan yangi mahalliy akkaunt yarating. Email tasdiqlanmaydi va serverga yuborilmaydi.
5. To‘xtatish uchun server oynasida `Ctrl+C` bosing yoki oynani yoping. Keyingi safar yana `BOSHLASH.bat`ni oching.

Terminal orqali ham ishlatish mumkin:

```powershell
cd LIFE_AI
npm start
```

Hech qanday `npm install` talab qilinmaydi: ishlaydigan React kutubxonasi va uning litsenziyalari `public/vendor/` ichiga kiritilgan. **Node.js 22.13+ talab qilinadi**, chunki ma’lumotlar bazasi uchun `node:sqlite` ishlatilgan. Node.js SQLite uchun eksperimental ogohlantirish ko‘rsatishi mumkin.

## 2. Hozir ishlaydigan imkoniyatlar

- Email va parol bilan shu kompyuterda ro‘yxatdan o‘tish, kirish, chiqish; har bir akkaunt yozuvlari alohida.
- Kundalik: sana, foydalanuvchi bildirgan kayfiyat, matn, o‘qish, ish, sport va uyqu miqdori; tahrirlash va o‘chirish.
- Maqsadlar, bajarilish foizi, vazifalar, kalendar, xotiralar va ularni o‘zgartirish/o‘chirish.
- O‘qish grafigi va bugungi, oxirgi 7, 30 va 365 kunlik yig‘ma hisobotlar. Vazifalar joriy holatiga qarab hisoblanadi; muddat kiritilmasa yaratilgan sana ishlatiladi. Maqsad foizlari foydalanuvchi tomonidan kiritiladi.
- Matnli suhbat va yozishmalar tarixi. Kalitsiz yordamchi qoidalar asosida javob beradi; u LLM emas. U saqlangan maqsadlar va xotiralarni eslatib, kundalik va reja bo‘yicha oddiy yordam beradi.
- Rozilik bilan ishlaydigan AI agent OpenAI Responses API orqali maqsadlar, bajarilmagan vazifalar va oxirgi kundaliklarni o‘qib, shaxsiy reja tuzadi. Javoblar oqimda ko‘rsatiladi. Foydalanuvchi aniq so‘ragandagina yangi vazifa yoki kundalik yozuvini saqlaydi; ma’lumotlar faqat kirgan foydalanuvchi akkauntiga tegishli.
- Mikrofonni foydalanuvchi bosganda yoqish; brauzer qo‘llasa ovozni matnga aylantirish; brauzer ovozida javobni eshittirish. Yozuv faqat alohida **Yozuvni saqlash** tugmasi bosilganda saqlanadi. Saqlangan yozuvni tinglash va o‘chirish mumkin. Bir yozuv uchun limit 4 MB.
- Ovozlar va o‘zbekcha talaffuz qurilma/brauzerdagi ovozlarga bog‘liq; erkak va ayol ovozi doim mavjud bo‘lmasligi mumkin. Ovozdan matnga funksiyasi ham brauzer, internet va qo‘llab-quvvatlanadigan tilga bog‘liq bo‘lib, ba’zi brauzerlarda ishlamasligi mumkin.
- Qorong‘i/yorug‘ rejim, responsive dizayn, PWA manifesti va statik qobiq uchun service worker. Ilovaning ma’lumotlarni o‘qishi va saqlashi uchun mahalliy server ishlab turishi kerak.
- JSON eksport, barcha yozuvlarni tozalash va akkauntni o‘chirish.

## 3. Haqiqiy AI xizmatini ixtiyoriy ulash

1. `.env.example` faylidan nusxa oling va `package.json` yoniga `.env` nomi bilan saqlang.
2. `.env` ichida `OPENAI_API_KEY=` dan keyin o‘z API kalitingizni kiriting. `OPENAI_MODEL=gpt-6-luna` boshlang‘ich model sifatida sozlangan. `.env.example` namuna fayl, unga kalit yozmang.
3. Serverni qayta ishga tushiring. Kalitni chatga yoki frontend fayllariga yozmang, boshqalar bilan ulashmang.
4. Ilovadagi **AI suhbat** sahifasida ma’lumotlarni xizmatga yuborishga rozilik katagini belgilang. Roziliksiz agent vositalari chaqirilmaydi va mahalliy yordamchi ishlaydi.

Rozilik berilganda yangi xabar, so‘nggi suhbatning bir qismi va saqlangan maqsad, kundalik, vazifa va xotiralarning cheklangan qismi AI xizmatiga yuboriladi. Javoblar oqimda uzatiladi, OpenAI javobni saqlash o‘chirilgan (`store: false`). Saqlangan ovoz fayllari yuborilmaydi. Agent maqsad, ochiq vazifa va so‘nggi kundaliklarni kerak bo‘lganda o‘qishi, foydalanuvchi aniq buyurganda vazifa yoki kundalik qo‘shishi mumkin. U yozuvlarni o‘chira yoki tahrirlay olmaydi. Tashqi xizmat internet, ishlaydigan kalit va xizmat tarifiga bog‘liq; xarajat chiqishi mumkin. Kalit noto‘g‘ri yoki xizmat ishlamasa, xabar saqlanadi va ilova mahalliy javob beradi.

## 4. Arxitektura

```text
Brauzer: React + CSS + Web Speech/MediaRecorder
                 |
           JSON REST API
                 |
Node.js HTTP server + AI xizmatiga server tomondan so‘rov
                 |
       SQLite: users, sessions, records
```

`public/` — React interfeysi va PWA fayllari. `server/index.js` — autentifikatsiya, REST va statik fayllar serveri. `server/storage.js` — SQLite. `server/assistant.js` — mahalliy yordamchi va ixtiyoriy LLM ulanishi. `tests/` — API integratsion tekshiruvlari. `data/life-ai.sqlite` — birinchi ishga tushirishda yaratiladigan haqiqiy foydalanuvchi ma’lumotlari; Git va arxivga kiritilmaydi.

So‘ralgan React ishlatilgan. **Express, Tailwind CSS, Framer Motion, Recharts va PostgreSQL/Supabase bu MVPda hali ulanmagan**: server Node.js HTTP, bazasi SQLite, grafikalari CSS orqali ishlaydi. `db/postgresql-schema.sql` faqat keyingi migratsiya uchun boshlang‘ich sxema, ishlayotgan PostgreSQL adapteri emas. Google orqali kirish ham hali qo‘shilmagan. Bu tanlov mavjud muhitda paketlarni yuklab bo‘lmagani sababli dastlabki versiyani ishga tushirishga imkon beradi.

## 5. Ma’lumotlar tuzilishi

- `users`: id, email, ism, tasodifiy salt, `scrypt` bilan olingan parol xeshi, yaratilgan vaqt.
- `sessions`: token xeshi, foydalanuvchi idsi, tugash vaqti. Brauzerda HttpOnly va SameSite=Strict cookie ishlatiladi.
- `records`: id, foydalanuvchi idsi, tur, JSON ma’lumot, yaratilgan va o‘zgartirilgan vaqt. Turlar: `journal`, `goal`, `task`, `memory`, `message`, `audio`.
- Har bir yozuv o‘qilganda/o‘zgartirilganda foydalanuvchi idsi bilan tekshiriladi. Ma’lumotlar bazasi diskda shifrlanmagan; shu kompyuterga kirish huquqiga ega odamlar uni ko‘rishi mumkin.

## 6. API

| Metod va manzil | Vazifasi |
| --- | --- |
| `POST /api/auth/register`, `POST /api/auth/login` | Ro‘yxatdan o‘tish va kirish |
| `GET /api/auth/me`, `POST /api/auth/logout` | Sessiya va chiqish |
| `GET /api/bootstrap` | Foydalanuvchi va yozuvlar (audio mazmunisiz) |
| `POST /api/records/:type` | Yozuv yaratish |
| `GET /api/records/:type/:id` | Bitta yozuv, jumladan saqlangan audio |
| `PUT /api/records/:type/:id`, `DELETE /api/records/:type/:id` | Tahrirlash va o‘chirish |
| `POST /api/chat` | Xabar saqlash va javob olish |
| `PATCH /api/profile` | Ismni yangilash |
| `GET /api/export` | Barcha ma’lumotlarni JSON ko‘rinishida olish |
| `DELETE /api/data`, `DELETE /api/account` | Yozuvlarni yoki akkauntni o‘chirish |

Yozuv API turlari: `journal`, `goal`, `task`, `memory`, `audio`. O‘zgartiruvchi so‘rovlar JSON, autentifikatsiya va bir xil manbani talab qiladi.

## 7. Sinov

`npm test` buyrug‘i ikkita foydalanuvchi, ma’lumotlar ajratilishi, kundalik/maqsad saqlash, suhbat, eksport, o‘zgartirish va o‘chirishni xotiradagi alohida bazada tekshiradi.

## 8. Serverga joylashtirish va keyingi bosqichlar

Hozirgi server xavfsizlik uchun faqat `127.0.0.1` da tinglaydi. Internetga to‘g‘ridan-to‘g‘ri ochmang. Internetdagi haqiqiy ishga tushirishdan avval quyidagilarni bajaring:

1. PostgreSQL/Supabase adapterini amalga oshiring, ma’lumotlarni ko‘chirish va zaxiralashni tekshiring; barcha so‘rovlarni foydalanuvchi bo‘yicha ajrating. Google OAuth, emailni tekshirish va parolni tiklashni ishlab chiqing.
2. Haqiqiy domenli, HTTPS yoqilgan Node.js server va doimiy baza tanlang. Reverse proxy ilovaga ichki tarmoqda murojaat qilsin; maxfiy kalitlar serverning muhit o‘zgaruvchilari orqali berilsin. Ishchi servis va baza uchun avtomatik qayta ishga tushirish hamda zaxira nusxa rejasini sozlang.
3. Sessiyalarga `Secure` cookie, kuchli autentifikatsiya himoyasi, audit va mustaqil xavfsizlik tekshiruvi qo‘shing. Shaxsiy ma’lumotlar va ovozlarni shifrlash, saqlash muddatlari va tiklashni ishlab chiqing.
4. Bir akkauntni telefon va noutbukda sinab ko‘ring; PWA ikonkalari, iOS o‘rnatish, uzilishdagi holatlar, foydalanuvchilar ajratilishi va AI/ovoz provayderlarini alohida tekshiring.

Hozircha telefon–noutbuk sinxronlash, bulutli ma’lumotlar bazasi, Google kirish, serverga chiqarish, maxsus STT/TTS API va yuqori sifatli o‘zbekcha erkak/ayol ovozlari **tayyor emas**. Bularga xizmat hisoblari, kalitlar va qo‘shimcha dasturlash kerak. Lokal hisob parolini unutganda tiklash funksiyasi ham hali yo‘q: parolni ishonchli joyda saqlang.
