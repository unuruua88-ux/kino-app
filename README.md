# Монгол Кино

Next.js, Tailwind, Firebase (Auth, Firestore, Storage) ашигласан кино үзэх вэб апп. Week-8, 8.1 хичээлийн төсөл.

| Эрх | Юу хийж чадах вэ |
|---|---|
| guest (зочин) | Киноны жагсаалт, мэдээлэл харах, гишүүнчлэлийн хүсэлт илгээх |
| member (гишүүн) | Дээрх бүгд + видео үзэх |
| admin (админ) | Кино нэмэх, засах, устгах, нийтлэх, гишүүнчлэл зөвшөөрөх |

## Картгүйгээр ажиллуулах (Firebase Emulator)

```bash
node dev-local.mjs
```

- Апп: http://localhost:9002
- Локал Firebase консол: http://localhost:4000
- Унтраах: `Ctrl+C`. Өгөгдөл `emulator-data/` хавтсанд хадгалагдана.

Хажуугийн `../firebase-emulator/` хавтсанд Java болон firebase-tools байх ёстой. Жинхэнэ Firebase-д юу ч бичигдэхгүй.

## Жинхэнэ Firebase холбох (нэг удаа)

1. https://console.firebase.google.com → **Create a project** (жишээ нь `kino-web`).
2. **Authentication** → Get started → Sign-in method → **Email/Password** → Enable.
3. **Firestore Database** → Create database → **Production mode**.
4. **Storage** → Get started → **Production mode**. Энд Blaze төлөвлөгөө буюу төлбөрийн карт шаардана. Budget alert заавал тавиарай; энэ нь зөвхөн мэдэгдэл бөгөөд зардлыг зогсоохгүй.
5. **Project settings** → Your apps → **Web (</>)** → нэр өгөөд Register → `firebaseConfig` утгууд гарна.
6. `.env.example`-ийг `.env.local` нэрээр хуулж, утгуудаа бөглөнө.
7. Rules байршуулах: `firestore.rules` файлын агуулгыг Firestore → Rules дээр, `storage.rules`-ийг Storage → Rules дээр буулгаад **Publish** дарна. Storage rules нь Firestore уншдаг тул зөвшөөрөл асуувал зөвшөөрнө.

## Жинхэнэ Firebase-тэй ажиллуулах

```bash
npm install
npm run dev
```

http://localhost:9002 нээнэ.

## Анхны админ үүсгэх

1. Апп дээр өөрийн и-мэйлээр бүртгүүлнэ.
2. Firebase Console → Firestore → `users` → өөрийн баримт → `role` талбарыг `admin` болгоно.
3. Дээд цэсэнд **Админ** гарч ирнэ.

## Бүтэц

```
src/app/            хуудсууд: /, /browse, /movie/[id], /login, /membership, /admin
src/components/     карт, форм, толгой хэсэг
src/lib/firebase.ts Firebase холболт
src/lib/data.ts     Firestore, Storage-ийн бүх үйлдэл
firestore.rules     өгөгдлийн сангийн хамгаалалт
storage.rules       зураг, видеоны хамгаалалт
```

## Vercel дээр байршуулах

GitHub руу push хийгээд Vercel дээр import хийнэ. `.env.local` доторх утгуудыг Vercel → Settings → Environment Variables дээр нэмнэ. `.env.local` файл git рүү орохгүй.
