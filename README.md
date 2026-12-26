# Popeye Trace
A 3D harbor territory-capture arcade puzzle by Jawk Games. Draw a route from secured tiles and reconnect without letting rival crabs and spinners cut the exposed trail. Fill the required territory for each stage.
30 original boards in six worlds, guardian rounds, spinach freeze, lives, score, stars, wardrobe, bilingual UI, checkpoint rewards and local progress. The sailor uses the studio's shared model. Original terrain, graphics, mechanics and procedural sound.
- Browser: open web/index.html from a web server. Keyboard arrows/WASD or mobile direction buttons, Space to freeze.
- Development: npm ci, npm run build, npm test, npm run check (Chromium path via CHROME_PATH).
- Native: npx cap sync then Android Studio/Xcode. Separate Android and iOS AdMob apps and units; web rewards are explicitly simulated. No live ad interactions or store publication. Real-device performance remains unverified.

## Jawk Games — UI / ses ve AAB öncesi kontrol
- Mevcut kapak yükleme ilerledikçe soldan sağa renklenir. Web: sağ üst tam ekran / O; destekleyen tarayıcıda portre kilidi. Native: sistem çubukları gizlenir, iOS ana ekran çizgisi otomatik gizlenir.
- Ses ayarı: müzik + efekt → yalnız efekt → sessiz → ilk durum. Seçim kayıtlıdır. Arka plana geçince, odak kaybolunca veya tam ekran reklamdayken ses üretilmez.
- **AAB almadan önce** tüm oyun içi arayüz, öğretici, mesaj ve açıklamalar şu 16 dile çevrilip test edilecek: en-US, tr-TR, es-ES, fr-FR, de-DE, pt-BR, ru-RU, id, vi, ja-JP, zh-CN, ko-KR, hi-IN, ar, bn-BD, ur. Bu güncellemede çeviri yapılmadı. Dil seçimi açılır liste; mevcut İngilizce/Türkçe korunur. Popeye adı değişmez.
- Sesler mevcut projedeki özgün prosedürel efekt ve müzik kodudur (`src/audio.js`); yeni ses/görsel varlığı eklenmedi. Mağaza yayını veya AAB işlemi yapılmadı.
