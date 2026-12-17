#!/usr/bin/env node
// Builds the README in every app language from one template, so all versions keep the same layout.
// Output goes to the folder given as the first argument (default: the repository root).
//   node tools/readme/readme.js [outDir]
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', '..');
const outDir = process.argv[2] || root;
const brand = JSON.parse(fs.readFileSync(path.join(root, 'assets', 'brand', 'brand.json'), 'utf8'));
const pub = JSON.parse(fs.readFileSync(path.join(__dirname, 'public.json'), 'utf8'));
const site = `https://${pub.owner.toLowerCase()}.github.io/${pub.repo}/`;
const repoUrl = `https://github.com/${pub.owner}/${pub.repo}`;

const langs = [
  ['en', 'English', 'README.md'], ['he', 'עברית', 'docs/readme/README.he.md'], ['ar', 'العربية', 'docs/readme/README.ar.md'],
  ['ru', 'Русский', 'docs/readme/README.ru.md'], ['es', 'Español', 'docs/readme/README.es.md'], ['fr', 'Français', 'docs/readme/README.fr.md'],
  ['de', 'Deutsch', 'docs/readme/README.de.md'], ['pt', 'Português', 'docs/readme/README.pt.md'],
];
const rtl = new Set(['he', 'ar']);

// Texts per language. Keep keys identical across languages.
const T = {
  en: {
    tagline: brand.tagline_en,
    intro: 'Camora turns an Android phone into a small video hub for your own cameras: watch IP cameras and HDMI capture cards, record them, get motion alerts, and put them on any screen in the house. No account, no ads, no tracking.',
    aiNote: 'Camora was built with the help of AI and reviewed by the developer.',
    features: 'Features',
    f: [
      ['📷', 'IP cameras', 'RTSP over TCP or UDP, ONVIF discovery, automatic reconnect. Passwords are encrypted on the phone.'],
      ['🎮', 'Capture cards', 'USB HDMI capture cards (UVC) with sound, mode selection and a live frame-rate readout.'],
      ['⏺️', 'Recording', 'MP4 with sound, record on motion, cleanup by age or storage limit, save to the gallery.'],
      ['🔔', 'Motion alerts', 'Three sensitivities, notifications, keeps watching in the background and with the screen off.'],
      ['📺', 'On every screen', 'Low-delay browser player, live TS for DLNA TVs, Chromecast, HLS for VLC and other players.'],
      ['✨', 'Quality', 'Up to 4K, quality presets, H.264 or H.265 per camera.'],
      ['🔒', 'Private', 'Everything stays on your network. Optional HTTPS, and remote access only if you turn it on.'],
      ['🌍', '8 languages', 'English, Hebrew, Arabic, Russian, Spanish, French, German and Portuguese.'],
    ],
    screens: 'Screenshots',
    get: 'Get Camora',
    getText: 'Coming soon to Google Play. Until then you can build it from source (below).',
    apk: '**[Download the APK (direct, not Google Play)](https://github.com/solvaris-studio/camora/releases/download/v1.0.0/camora-1.0.0.apk)** — version 1.0.0, from [GitHub Releases](https://github.com/solvaris-studio/camora/releases/tag/v1.0.0). Allow installing from unknown sources on your device first.',
    play: 'Google Play: coming soon',
    stream: 'Watching on other screens',
    streamRows: [
      ['Computer or phone browser', 'Lowest delay (about half a second)'],
      ['Samsung and other DLNA TVs', 'Live TS, a few seconds of delay from the TV'],
      ['Chromecast / Google TV', 'HLS, a few seconds of delay from the receiver'],
      ['VLC, OBS and other players', 'HLS or live TS address'],
    ],
    streamCols: ['Where', 'How'],
    hw: 'Requirements',
    hwText: 'Android 8.0 or newer. A capture card needs USB OTG (an adapter or a USB-C card). For long recordings use a USB-C hub with charging: a capture card and continuous encoding use a lot of battery.',
    build: 'Build from source',
    buildText: 'You need JDK 17+ and the Android SDK 37.1.',
    docs: 'Documentation',
    docList: [
      ['docs/ARCHITECTURE.md', 'How video flows from a source to recordings and viewers'],
      ['docs/TESTING.md', 'Testing without hardware: fake RTSP cameras and measuring tools'],
      ['docs/RELEASE.md', 'Signing and release builds'],
      ['.github/CONTRIBUTING.md', 'How to contribute'],
    ],
    privacy: 'Privacy',
    privacyText: 'Camora has no account, no ads and no analytics, and sends nothing to its developer unless you choose Send feedback.',
    privacyLink: 'Read the privacy policy',
    support: 'Support the project',
    supportText: 'Camora is free and open source. If it is useful to you, you can support its development:',
    contribute: 'Contributing',
    contributeText: 'Bug reports, ideas and pull requests are welcome. Please read CONTRIBUTING.md first.',
    license: 'License',
    licenseText: 'Apache License 2.0. Third-party components and their licenses are listed in the app (Settings, Tools, Open-source licenses).',
    website: 'Website',
  },
  he: {
    tagline: brand.tagline_he,
    intro: 'Camora הופכת טלפון אנדרואיד למרכז וידאו קטן למצלמות שלך: צפייה במצלמות IP ובכרטיסי לכידה HDMI, הקלטה, התראות תנועה, ושידור לכל מסך בבית. בלי חשבון, בלי פרסומות ובלי מעקב.',
    aiNote: 'Camora נבנתה בעזרת AI ונסקרה בידי המפתח.',
    features: 'יכולות',
    f: [
      ['📷', 'מצלמות IP', 'RTSP ב-TCP או UDP, חיפוש ONVIF, התחברות מחדש אוטומטית. הסיסמאות מוצפנות בטלפון.'],
      ['🎮', 'כרטיסי לכידה', 'כרטיסי HDMI ב-USB ‏(UVC) עם קול, בחירת מצב ומדידת קצב פריימים חיה.'],
      ['⏺️', 'הקלטה', 'MP4 עם קול, הקלטה כשיש תנועה, מחיקה לפי גיל או נפח, שמירה בגלריה.'],
      ['🔔', 'התראות תנועה', 'שלוש רמות רגישות, התראות, ממשיך לנטר ברקע וגם כשהמסך כבוי.'],
      ['📺', 'על כל מסך', 'נגן דפדפן בהשהיה נמוכה, TS חי לטלוויזיות DLNA, ‏Chromecast, ‏HLS ל-VLC ולנגנים אחרים.'],
      ['✨', 'איכות', 'עד 4K, רמות איכות, ‏H.264 או H.265 לכל מצלמה.'],
      ['🔒', 'פרטיות', 'הכל נשאר ברשת שלך. ‏HTTPS לבחירה, וגישה מרחוק רק אם מפעילים אותה.'],
      ['🌍', '8 שפות', 'אנגלית, עברית, ערבית, רוסית, ספרדית, צרפתית, גרמנית ופורטוגזית.'],
    ],
    screens: 'צילומי מסך',
    get: 'הורדה',
    getText: 'בקרוב ב-Google Play. עד אז אפשר לבנות מהקוד (למטה).',
    apk: '**[הורדת APK ישירה (לא מ-Google Play)](https://github.com/solvaris-studio/camora/releases/download/v1.0.0/camora-1.0.0.apk)** — גרסה 1.0.0, מתוך [GitHub Releases](https://github.com/solvaris-studio/camora/releases/tag/v1.0.0). יש לאשר קודם במכשיר התקנה ממקור לא מוכר.',
    play: 'Google Play: בקרוב',
    stream: 'צפייה במסכים אחרים',
    streamRows: [
      ['דפדפן במחשב או בטלפון', 'ההשהיה הנמוכה ביותר (כחצי שנייה)'],
      ['טלוויזיות Samsung ו-DLNA אחרות', 'TS חי, כמה שניות השהיה מצד הטלוויזיה'],
      ['Chromecast / Google TV', 'HLS, כמה שניות השהיה מצד המקלט'],
      ['VLC, ‏OBS ונגנים אחרים', 'כתובת HLS או TS חי'],
    ],
    streamCols: ['איפה', 'איך'],
    hw: 'דרישות',
    hwText: 'Android 8.0 ומעלה. כרטיס לכידה צריך USB OTG (מתאם או כרטיס עם USB-C). להקלטות ארוכות כדאי מפצל USB-C עם טעינה: כרטיס לכידה וקידוד רציף צורכים הרבה סוללה.',
    build: 'בנייה מהקוד',
    buildText: 'צריך JDK 17 ומעלה ו-Android SDK 37.1.',
    docs: 'מסמכים',
    docList: [
      ['docs/ARCHITECTURE.md', 'איך הווידאו זורם מהמקור להקלטות ולצופים'],
      ['docs/TESTING.md', 'בדיקות בלי חומרה: מצלמות RTSP מדומות וכלי מדידה'],
      ['docs/RELEASE.md', 'חתימה וגרסאות הפצה'],
      ['.github/CONTRIBUTING.md', 'איך לתרום'],
    ],
    privacy: 'פרטיות',
    privacyText: 'ל-Camora אין חשבון, אין פרסומות ואין אנליטיקה, והיא לא שולחת שום דבר למפתח, אלא אם בוחרים בעצמכם "שליחת משוב".',
    privacyLink: 'למדיניות הפרטיות',
    support: 'תמיכה בפרויקט',
    supportText: 'Camora חינמית ובקוד פתוח. אם היא עוזרת לך, אפשר לתמוך בפיתוח:',
    contribute: 'תרומה לקוד',
    contributeText: 'דיווחי באגים, רעיונות ובקשות משיכה יתקבלו בשמחה. קודם כדאי לקרוא את CONTRIBUTING.md.',
    license: 'רישיון',
    licenseText: 'Apache License 2.0. הרכיבים של צד שלישי והרישיונות שלהם מופיעים באפליקציה (הגדרות, כלים, רישיונות קוד פתוח).',
    website: 'אתר',
  },
  ar: {
    tagline: 'كاميراتك وبطاقة الالتقاط، مسجلة وعلى كل شاشة.',
    intro: 'يحوّل Camora هاتف أندرويد إلى مركز فيديو صغير لكاميراتك: شاهد كاميرات IP وبطاقات التقاط HDMI، وسجّلها، واحصل على تنبيهات الحركة، واعرضها على أي شاشة في المنزل. بلا حساب ولا إعلانات ولا تتبع.',
    aiNote: 'تم بناء Camora بمساعدة الذكاء الاصطناعي ومراجعته من قِبل المطوّر.',
    features: 'الميزات',
    f: [
      ['📷', 'كاميرات IP', 'RTSP عبر TCP أو UDP، اكتشاف ONVIF، إعادة اتصال تلقائية. كلمات المرور مشفرة على الهاتف.'],
      ['🎮', 'بطاقات الالتقاط', 'بطاقات التقاط HDMI عبر USB ‏(UVC) مع الصوت واختيار الوضع وقياس معدل الإطارات.'],
      ['⏺️', 'التسجيل', 'MP4 مع الصوت، تسجيل عند الحركة، حذف حسب العمر أو المساحة، حفظ في المعرض.'],
      ['🔔', 'تنبيهات الحركة', 'ثلاث درجات حساسية وإشعارات، ويستمر في المراقبة في الخلفية ومع إطفاء الشاشة.'],
      ['📺', 'على كل شاشة', 'مشغّل متصفح بتأخير منخفض، ‏TS مباشر لتلفزيونات DLNA، ‏Chromecast، و-HLS لـ VLC.'],
      ['✨', 'الجودة', 'حتى 4K، إعدادات جودة مسبقة، ‏H.264 أو H.265 لكل كاميرا.'],
      ['🔒', 'الخصوصية', 'كل شيء يبقى على شبكتك. ‏HTTPS اختياري، والوصول عن بُعد فقط إن فعّلته.'],
      ['🌍', '8 لغات', 'الإنجليزية والعبرية والعربية والروسية والإسبانية والفرنسية والألمانية والبرتغالية.'],
    ],
    screens: 'لقطات الشاشة',
    get: 'الحصول على Camora',
    getText: 'قريبًا على Google Play. حتى ذلك الحين يمكنك بناؤه من المصدر (أدناه).',
    apk: '**[تنزيل APK مباشرة (ليس من Google Play)](https://github.com/solvaris-studio/camora/releases/download/v1.0.0/camora-1.0.0.apk)** — الإصدار 1.0.0 من [GitHub Releases](https://github.com/solvaris-studio/camora/releases/tag/v1.0.0). اسمح أولًا بالتثبيت من مصادر غير معروفة على جهازك.',
    play: 'Google Play: قريبًا',
    stream: 'المشاهدة على شاشات أخرى',
    streamRows: [
      ['متصفح الكمبيوتر أو الهاتف', 'أقل تأخير (نحو نصف ثانية)'],
      ['تلفزيونات Samsung وغيرها (DLNA)', 'TS مباشر، تأخير بضع ثوانٍ من التلفزيون'],
      ['Chromecast / Google TV', 'HLS، تأخير بضع ثوانٍ من جهاز الاستقبال'],
      ['VLC و-OBS ومشغلات أخرى', 'عنوان HLS أو TS مباشر'],
    ],
    streamCols: ['أين', 'كيف'],
    hw: 'المتطلبات',
    hwText: 'أندرويد 8.0 أو أحدث. تحتاج بطاقة الالتقاط إلى USB OTG. للتسجيلات الطويلة استخدم موزع USB-C مع الشحن.',
    build: 'البناء من المصدر',
    buildText: 'تحتاج JDK 17 أو أحدث و-Android SDK 37.1.',
    docs: 'التوثيق',
    docList: [
      ['docs/ARCHITECTURE.md', 'كيف ينتقل الفيديو من المصدر إلى التسجيلات والمشاهدين'],
      ['docs/TESTING.md', 'الاختبار بلا أجهزة: كاميرات RTSP وهمية وأدوات قياس'],
      ['docs/RELEASE.md', 'التوقيع وإصدارات النشر'],
      ['.github/CONTRIBUTING.md', 'كيفية المساهمة'],
    ],
    privacy: 'الخصوصية',
    privacyText: 'لا حساب ولا إعلانات ولا تحليلات في Camora، ولا يرسل شيئًا إلى المطوّر إلا إذا اخترت "إرسال ملاحظات" بنفسك.',
    privacyLink: 'اقرأ سياسة الخصوصية',
    support: 'ادعم المشروع',
    supportText: 'Camora مجاني ومفتوح المصدر. إن كان مفيدًا لك يمكنك دعم تطويره:',
    contribute: 'المساهمة',
    contributeText: 'نرحب بتقارير الأخطاء والأفكار وطلبات الدمج. اقرأ CONTRIBUTING.md أولًا.',
    license: 'الترخيص',
    licenseText: 'Apache License 2.0. مكونات الطرف الثالث وتراخيصها مذكورة في التطبيق (الإعدادات، الأدوات، تراخيص المصادر المفتوحة).',
    website: 'الموقع',
  },
  ru: {
    tagline: 'Ваши камеры и карта захвата: запись и любой экран.',
    intro: 'Camora превращает телефон на Android в небольшой видеоцентр для ваших камер: смотрите IP-камеры и HDMI-карты захвата, записывайте их, получайте уведомления о движении и выводите на любой экран дома. Без аккаунта, рекламы и слежки.',
    aiNote: 'Camora создана с помощью ИИ и прошла ревью разработчика.',
    features: 'Возможности',
    f: [
      ['📷', 'IP-камеры', 'RTSP по TCP или UDP, поиск ONVIF, автоматическое переподключение. Пароли шифруются на телефоне.'],
      ['🎮', 'Карты захвата', 'USB HDMI-карты захвата (UVC) со звуком, выбором режима и измерением частоты кадров.'],
      ['⏺️', 'Запись', 'MP4 со звуком, запись по движению, очистка по возрасту или объёму, сохранение в галерею.'],
      ['🔔', 'Движение', 'Три уровня чувствительности, уведомления, работа в фоне и с выключенным экраном.'],
      ['📺', 'На любой экран', 'Браузер с малой задержкой, live TS для DLNA-телевизоров, Chromecast, HLS для VLC.'],
      ['✨', 'Качество', 'До 4K, пресеты качества, H.264 или H.265 для каждой камеры.'],
      ['🔒', 'Приватность', 'Всё остаётся в вашей сети. HTTPS по желанию, удалённый доступ только если включить.'],
      ['🌍', '8 языков', 'Английский, иврит, арабский, русский, испанский, французский, немецкий, португальский.'],
    ],
    screens: 'Скриншоты',
    get: 'Установка',
    getText: 'Скоро в Google Play. А пока можно собрать из исходников (ниже).',
    apk: '**[Скачать APK напрямую (не из Google Play)](https://github.com/solvaris-studio/camora/releases/download/v1.0.0/camora-1.0.0.apk)** — версия 1.0.0, из [GitHub Releases](https://github.com/solvaris-studio/camora/releases/tag/v1.0.0). Сначала разрешите на устройстве установку из неизвестных источников.',
    play: 'Google Play: скоро',
    stream: 'Просмотр на других экранах',
    streamRows: [
      ['Браузер на компьютере или телефоне', 'Минимальная задержка (около полсекунды)'],
      ['Samsung и другие DLNA-телевизоры', 'Live TS, несколько секунд задержки на стороне ТВ'],
      ['Chromecast / Google TV', 'HLS, несколько секунд задержки на стороне приёмника'],
      ['VLC, OBS и другие плееры', 'Адрес HLS или live TS'],
    ],
    streamCols: ['Где', 'Как'],
    hw: 'Требования',
    hwText: 'Android 8.0 или новее. Для карты захвата нужен USB OTG. Для долгой записи используйте USB-C хаб с зарядкой.',
    build: 'Сборка из исходников',
    buildText: 'Нужны JDK 17+ и Android SDK 37.1.',
    docs: 'Документация',
    docList: [
      ['docs/ARCHITECTURE.md', 'Как видео идёт от источника к записям и зрителям'],
      ['docs/TESTING.md', 'Тестирование без железа: фейковые RTSP-камеры и инструменты'],
      ['docs/RELEASE.md', 'Подпись и релизные сборки'],
      ['.github/CONTRIBUTING.md', 'Как помочь проекту'],
    ],
    privacy: 'Приватность',
    privacyText: 'В Camora нет аккаунта, рекламы и аналитики, и она ничего не отправляет разработчику, если вы сами не выберете «Отправить отзыв».',
    privacyLink: 'Политика конфиденциальности',
    support: 'Поддержать проект',
    supportText: 'Camora бесплатна и с открытым кодом. Если она вам полезна, можно поддержать разработку:',
    contribute: 'Участие',
    contributeText: 'Сообщения об ошибках, идеи и pull request приветствуются. Сначала прочитайте CONTRIBUTING.md.',
    license: 'Лицензия',
    licenseText: 'Apache License 2.0. Сторонние компоненты и их лицензии перечислены в приложении (Настройки, Инструменты, Лицензии открытого ПО).',
    website: 'Сайт',
  },
  es: {
    tagline: 'Tus cámaras y tu capturadora, grabadas y en cualquier pantalla.',
    intro: 'Camora convierte un teléfono Android en un pequeño centro de vídeo para tus cámaras: mira cámaras IP y capturadoras HDMI, grábalas, recibe avisos de movimiento y llévalas a cualquier pantalla de casa. Sin cuenta, sin anuncios, sin rastreo.',
    aiNote: 'Camora se creó con ayuda de IA y la revisó el desarrollador.',
    features: 'Funciones',
    f: [
      ['📷', 'Cámaras IP', 'RTSP por TCP o UDP, búsqueda ONVIF, reconexión automática. Las contraseñas se cifran en el teléfono.'],
      ['🎮', 'Capturadoras', 'Capturadoras HDMI por USB (UVC) con sonido, selección de modo y medición de fotogramas.'],
      ['⏺️', 'Grabación', 'MP4 con sonido, grabar con movimiento, limpieza por antigüedad o espacio, guardar en la galería.'],
      ['🔔', 'Movimiento', 'Tres sensibilidades, notificaciones, sigue vigilando en segundo plano y con la pantalla apagada.'],
      ['📺', 'En cualquier pantalla', 'Navegador con poco retardo, TS en vivo para TVs DLNA, Chromecast, HLS para VLC.'],
      ['✨', 'Calidad', 'Hasta 4K, niveles de calidad, H.264 o H.265 por cámara.'],
      ['🔒', 'Privacidad', 'Todo queda en tu red. HTTPS opcional y acceso remoto solo si lo activas.'],
      ['🌍', '8 idiomas', 'Inglés, hebreo, árabe, ruso, español, francés, alemán y portugués.'],
    ],
    screens: 'Capturas',
    get: 'Descargar',
    getText: 'Pronto en Google Play. Mientras tanto puedes compilarla desde el código (abajo).',
    apk: '**[Descargar el APK (directo, no Google Play)](https://github.com/solvaris-studio/camora/releases/download/v1.0.0/camora-1.0.0.apk)** — versión 1.0.0, desde [GitHub Releases](https://github.com/solvaris-studio/camora/releases/tag/v1.0.0). Primero permite instalar desde fuentes desconocidas en tu dispositivo.',
    play: 'Google Play: próximamente',
    stream: 'Ver en otras pantallas',
    streamRows: [
      ['Navegador de ordenador o móvil', 'El menor retardo (medio segundo aprox.)'],
      ['TVs Samsung y otras DLNA', 'TS en vivo, unos segundos de retardo de la TV'],
      ['Chromecast / Google TV', 'HLS, unos segundos de retardo del receptor'],
      ['VLC, OBS y otros reproductores', 'Dirección HLS o TS en vivo'],
    ],
    streamCols: ['Dónde', 'Cómo'],
    hw: 'Requisitos',
    hwText: 'Android 8.0 o posterior. La capturadora necesita USB OTG. Para grabaciones largas usa un hub USB-C con carga.',
    build: 'Compilar desde el código',
    buildText: 'Necesitas JDK 17+ y Android SDK 37.1.',
    docs: 'Documentación',
    docList: [
      ['docs/ARCHITECTURE.md', 'Cómo fluye el vídeo de la fuente a grabaciones y espectadores'],
      ['docs/TESTING.md', 'Pruebas sin hardware: cámaras RTSP falsas y herramientas'],
      ['docs/RELEASE.md', 'Firma y versiones de publicación'],
      ['.github/CONTRIBUTING.md', 'Cómo contribuir'],
    ],
    privacy: 'Privacidad',
    privacyText: 'Camora no tiene cuenta, anuncios ni analítica, y no envía nada a su desarrollador salvo que elijas «Enviar comentarios».',
    privacyLink: 'Política de privacidad',
    support: 'Apoya el proyecto',
    supportText: 'Camora es gratuita y de código abierto. Si te resulta útil, puedes apoyar su desarrollo:',
    contribute: 'Contribuir',
    contributeText: 'Informes de errores, ideas y pull requests son bienvenidos. Lee CONTRIBUTING.md primero.',
    license: 'Licencia',
    licenseText: 'Apache License 2.0. Los componentes de terceros y sus licencias aparecen en la app (Ajustes, Herramientas, Licencias de código abierto).',
    website: 'Web',
  },
  fr: {
    tagline: 'Vos caméras et votre carte de capture, enregistrées et sur tous les écrans.',
    intro: 'Camora transforme un téléphone Android en petit centre vidéo pour vos caméras : regardez vos caméras IP et cartes de capture HDMI, enregistrez-les, recevez des alertes de mouvement et diffusez-les sur n’importe quel écran de la maison. Sans compte, sans pub, sans pistage.',
    aiNote: 'Camora a été créée avec l’aide de l’IA et relue par le développeur.',
    features: 'Fonctionnalités',
    f: [
      ['📷', 'Caméras IP', 'RTSP en TCP ou UDP, découverte ONVIF, reconnexion automatique. Mots de passe chiffrés sur le téléphone.'],
      ['🎮', 'Cartes de capture', 'Cartes de capture HDMI USB (UVC) avec le son, choix du mode et mesure des images par seconde.'],
      ['⏺️', 'Enregistrement', 'MP4 avec le son, enregistrement au mouvement, nettoyage par âge ou espace, export vers la galerie.'],
      ['🔔', 'Alertes de mouvement', 'Trois sensibilités, notifications, surveillance en arrière-plan et écran éteint.'],
      ['📺', 'Sur tous les écrans', 'Lecteur navigateur à faible latence, TS en direct pour TV DLNA, Chromecast, HLS pour VLC.'],
      ['✨', 'Qualité', 'Jusqu’à la 4K, niveaux de qualité, H.264 ou H.265 par caméra.'],
      ['🔒', 'Vie privée', 'Tout reste sur votre réseau. HTTPS en option, accès distant seulement si vous l’activez.'],
      ['🌍', '8 langues', 'Anglais, hébreu, arabe, russe, espagnol, français, allemand et portugais.'],
    ],
    screens: 'Captures d’écran',
    get: 'Obtenir Camora',
    getText: 'Bientôt sur Google Play. En attendant, vous pouvez la compiler depuis les sources (ci-dessous).',
    apk: '**[Télécharger l\'APK (direct, pas Google Play)](https://github.com/solvaris-studio/camora/releases/download/v1.0.0/camora-1.0.0.apk)** — version 1.0.0, depuis [GitHub Releases](https://github.com/solvaris-studio/camora/releases/tag/v1.0.0). Autorisez d\'abord l\'installation depuis des sources inconnues sur votre appareil.',
    play: 'Google Play : bientôt',
    stream: 'Regarder sur d’autres écrans',
    streamRows: [
      ['Navigateur d’ordinateur ou de téléphone', 'Latence la plus faible (environ une demi-seconde)'],
      ['TV Samsung et autres DLNA', 'TS en direct, quelques secondes de latence côté TV'],
      ['Chromecast / Google TV', 'HLS, quelques secondes de latence côté récepteur'],
      ['VLC, OBS et autres lecteurs', 'Adresse HLS ou TS en direct'],
    ],
    streamCols: ['Où', 'Comment'],
    hw: 'Prérequis',
    hwText: 'Android 8.0 ou plus récent. Une carte de capture nécessite l’USB OTG. Pour les longs enregistrements, utilisez un hub USB-C avec charge.',
    build: 'Compiler depuis les sources',
    buildText: 'Il faut JDK 17+ et le SDK Android 37.1.',
    docs: 'Documentation',
    docList: [
      ['docs/ARCHITECTURE.md', 'Comment la vidéo va de la source aux enregistrements et aux spectateurs'],
      ['docs/TESTING.md', 'Tester sans matériel : fausses caméras RTSP et outils de mesure'],
      ['docs/RELEASE.md', 'Signature et versions de publication'],
      ['.github/CONTRIBUTING.md', 'Comment contribuer'],
    ],
    privacy: 'Vie privée',
    privacyText: 'Camora n’a ni compte, ni publicité, ni statistiques, et n’envoie rien à son développeur, sauf si vous choisissez « Envoyer un avis ».',
    privacyLink: 'Politique de confidentialité',
    support: 'Soutenir le projet',
    supportText: 'Camora est gratuite et open source. Si elle vous est utile, vous pouvez soutenir son développement :',
    contribute: 'Contribuer',
    contributeText: 'Rapports de bugs, idées et pull requests sont les bienvenus. Lisez d’abord CONTRIBUTING.md.',
    license: 'Licence',
    licenseText: 'Apache License 2.0. Les composants tiers et leurs licences sont listés dans l’appli (Réglages, Outils, Licences open source).',
    website: 'Site web',
  },
  de: {
    tagline: 'Deine Kameras und deine Capture-Karte, aufgenommen und auf jedem Bildschirm.',
    intro: 'Camora macht aus einem Android-Handy eine kleine Videozentrale für deine Kameras: IP-Kameras und HDMI-Capture-Karten ansehen, aufnehmen, bei Bewegung benachrichtigt werden und alles auf jeden Bildschirm im Haus bringen. Ohne Konto, ohne Werbung, ohne Tracking.',
    aiNote: 'Camora wurde mit Hilfe von KI entwickelt und vom Entwickler geprüft.',
    features: 'Funktionen',
    f: [
      ['📷', 'IP-Kameras', 'RTSP über TCP oder UDP, ONVIF-Suche, automatische Wiederverbindung. Passwörter werden auf dem Handy verschlüsselt.'],
      ['🎮', 'Capture-Karten', 'USB-HDMI-Capture-Karten (UVC) mit Ton, Moduswahl und gemessener Bildrate.'],
      ['⏺️', 'Aufnahme', 'MP4 mit Ton, Aufnahme bei Bewegung, Aufräumen nach Alter oder Speicher, in die Galerie speichern.'],
      ['🔔', 'Bewegungsalarm', 'Drei Empfindlichkeiten, Benachrichtigungen, läuft im Hintergrund und bei ausgeschaltetem Bildschirm.'],
      ['📺', 'Auf jedem Bildschirm', 'Browser mit geringer Verzögerung, Live-TS für DLNA-Fernseher, Chromecast, HLS für VLC.'],
      ['✨', 'Qualität', 'Bis 4K, Qualitätsstufen, H.264 oder H.265 pro Kamera.'],
      ['🔒', 'Privat', 'Alles bleibt in deinem Netz. HTTPS optional, Fernzugriff nur wenn du ihn einschaltest.'],
      ['🌍', '8 Sprachen', 'Englisch, Hebräisch, Arabisch, Russisch, Spanisch, Französisch, Deutsch und Portugiesisch.'],
    ],
    screens: 'Screenshots',
    get: 'Camora holen',
    getText: 'Bald bei Google Play. Bis dahin kannst du sie aus dem Quellcode bauen (unten).',
    apk: '**[APK herunterladen (direkt, nicht Google Play)](https://github.com/solvaris-studio/camora/releases/download/v1.0.0/camora-1.0.0.apk)** — Version 1.0.0, von [GitHub Releases](https://github.com/solvaris-studio/camora/releases/tag/v1.0.0). Erlaube zuerst auf deinem Gerät die Installation aus unbekannten Quellen.',
    play: 'Google Play: bald',
    stream: 'Auf anderen Bildschirmen ansehen',
    streamRows: [
      ['Browser auf Computer oder Handy', 'Geringste Verzögerung (etwa eine halbe Sekunde)'],
      ['Samsung- und andere DLNA-Fernseher', 'Live-TS, einige Sekunden Verzögerung durch den Fernseher'],
      ['Chromecast / Google TV', 'HLS, einige Sekunden Verzögerung durch den Empfänger'],
      ['VLC, OBS und andere Player', 'HLS- oder Live-TS-Adresse'],
    ],
    streamCols: ['Wo', 'Wie'],
    hw: 'Voraussetzungen',
    hwText: 'Android 8.0 oder neuer. Eine Capture-Karte braucht USB OTG. Für lange Aufnahmen einen USB-C-Hub mit Ladefunktion nutzen.',
    build: 'Aus dem Quellcode bauen',
    buildText: 'Du brauchst JDK 17+ und das Android SDK 37.1.',
    docs: 'Dokumentation',
    docList: [
      ['docs/ARCHITECTURE.md', 'Wie das Video von der Quelle zu Aufnahmen und Zuschauern fließt'],
      ['docs/TESTING.md', 'Testen ohne Hardware: simulierte RTSP-Kameras und Messwerkzeuge'],
      ['docs/RELEASE.md', 'Signieren und Release-Builds'],
      ['.github/CONTRIBUTING.md', 'Mitmachen'],
    ],
    privacy: 'Datenschutz',
    privacyText: 'Camora hat kein Konto, keine Werbung und keine Analyse und sendet nichts an den Entwickler, außer du wählst „Feedback senden“.',
    privacyLink: 'Datenschutzerklärung',
    support: 'Projekt unterstützen',
    supportText: 'Camora ist kostenlos und Open Source. Wenn sie dir hilft, kannst du die Entwicklung unterstützen:',
    contribute: 'Mitmachen',
    contributeText: 'Fehlerberichte, Ideen und Pull Requests sind willkommen. Bitte zuerst CONTRIBUTING.md lesen.',
    license: 'Lizenz',
    licenseText: 'Apache License 2.0. Fremdkomponenten und ihre Lizenzen stehen in der App (Einstellungen, Werkzeuge, Open-Source-Lizenzen).',
    website: 'Website',
  },
  pt: {
    tagline: 'Suas câmeras e sua placa de captura, gravadas e em qualquer tela.',
    intro: 'Camora transforma um celular Android em uma pequena central de vídeo para suas câmeras: assista câmeras IP e placas de captura HDMI, grave, receba alertas de movimento e leve tudo para qualquer tela da casa. Sem conta, sem anúncios, sem rastreamento.',
    aiNote: 'Camora foi criado com a ajuda de IA e revisado pelo desenvolvedor.',
    features: 'Recursos',
    f: [
      ['📷', 'Câmeras IP', 'RTSP por TCP ou UDP, busca ONVIF, reconexão automática. Senhas criptografadas no celular.'],
      ['🎮', 'Placas de captura', 'Placas de captura HDMI USB (UVC) com som, escolha de modo e medição de quadros.'],
      ['⏺️', 'Gravação', 'MP4 com som, gravar com movimento, limpeza por idade ou espaço, salvar na galeria.'],
      ['🔔', 'Alertas de movimento', 'Três sensibilidades, notificações, continua vigiando em segundo plano e com a tela apagada.'],
      ['📺', 'Em qualquer tela', 'Navegador com baixo atraso, TS ao vivo para TVs DLNA, Chromecast, HLS para VLC.'],
      ['✨', 'Qualidade', 'Até 4K, níveis de qualidade, H.264 ou H.265 por câmera.'],
      ['🔒', 'Privacidade', 'Tudo fica na sua rede. HTTPS opcional e acesso remoto só se você ativar.'],
      ['🌍', '8 idiomas', 'Inglês, hebraico, árabe, russo, espanhol, francês, alemão e português.'],
    ],
    screens: 'Capturas de tela',
    get: 'Baixar',
    getText: 'Em breve no Google Play. Até lá você pode compilar a partir do código (abaixo).',
    apk: '**[Baixar o APK (direto, não Google Play)](https://github.com/solvaris-studio/camora/releases/download/v1.0.0/camora-1.0.0.apk)** — versão 1.0.0, do [GitHub Releases](https://github.com/solvaris-studio/camora/releases/tag/v1.0.0). Permita antes a instalação de fontes desconhecidas no seu dispositivo.',
    play: 'Google Play: em breve',
    stream: 'Assistir em outras telas',
    streamRows: [
      ['Navegador no computador ou celular', 'Menor atraso (cerca de meio segundo)'],
      ['TVs Samsung e outras DLNA', 'TS ao vivo, alguns segundos de atraso da TV'],
      ['Chromecast / Google TV', 'HLS, alguns segundos de atraso do receptor'],
      ['VLC, OBS e outros players', 'Endereço HLS ou TS ao vivo'],
    ],
    streamCols: ['Onde', 'Como'],
    hw: 'Requisitos',
    hwText: 'Android 8.0 ou mais recente. A placa de captura precisa de USB OTG. Para gravações longas use um hub USB-C com carregamento.',
    build: 'Compilar a partir do código',
    buildText: 'Você precisa do JDK 17+ e do Android SDK 37.1.',
    docs: 'Documentação',
    docList: [
      ['docs/ARCHITECTURE.md', 'Como o vídeo vai da fonte às gravações e espectadores'],
      ['docs/TESTING.md', 'Testes sem hardware: câmeras RTSP falsas e ferramentas'],
      ['docs/RELEASE.md', 'Assinatura e versões de publicação'],
      ['.github/CONTRIBUTING.md', 'Como contribuir'],
    ],
    privacy: 'Privacidade',
    privacyText: 'Camora não tem conta, anúncios nem análises, e não envia nada ao desenvolvedor, a menos que você escolha “Enviar feedback”.',
    privacyLink: 'Política de privacidade',
    support: 'Apoie o projeto',
    supportText: 'Camora é gratuito e de código aberto. Se for útil para você, apoie o desenvolvimento:',
    contribute: 'Contribuir',
    contributeText: 'Relatos de bugs, ideias e pull requests são bem-vindos. Leia o CONTRIBUTING.md primeiro.',
    license: 'Licença',
    licenseText: 'Apache License 2.0. Componentes de terceiros e suas licenças estão no app (Configurações, Ferramentas, Licenças de código aberto).',
    website: 'Site',
  },
};

function readme(lang) {
  const t = T[lang];
  // Translations live in docs/readme/, two folders below the root that every link is relative to.
  const base = lang === 'en' ? '' : '../../';
  const dirOpen = rtl.has(lang) ? '<div dir="rtl">\n\n' : '';
  const dirClose = rtl.has(lang) ? '\n</div>\n' : '';
  const shot = rtl.has(lang) || lang === 'he' ? 'he' : 'en';
  const shotLang = lang === 'he' || lang === 'ar' ? 'he' : 'en';
  const langLinks = langs.map(([code, label, file]) => (code === lang ? `<b>${label}</b>` : `<a href="${base}${file}">${label}</a>`)).join(' · ');
  const badges = [
    `<a href="${base}LICENSE"><img alt="License" src="https://img.shields.io/badge/license-Apache%202.0-B8A4FF?style=flat-square"></a>`,
    `<img alt="Android 8.0+" src="https://img.shields.io/badge/Android-8.0%2B-3DDC84?style=flat-square&logo=android&logoColor=white">`,
    `<img alt="Kotlin" src="https://img.shields.io/badge/Kotlin-Jetpack%20Compose-7F52FF?style=flat-square&logo=kotlin&logoColor=white">`,
    `<a href="${repoUrl}/actions"><img alt="Build" src="${repoUrl}/actions/workflows/android.yml/badge.svg"></a>`,
  ].join('\n  ');
  const feats = t.f.map(([icon, title, text]) => `| ${icon} | **${title}** | ${text} |`).join('\n');
  const screens = ['1-cameras', '2-stream', '3-recordings', '4-settings']
    .map((s) => `<img src="${base}assets/store/screenshots/${shotLang}-${s}.png" width="23%" alt="">`).join('\n  ');
  // Donation links live in assets/brand/brand.json so the website uses the same list.
  const donateList = brand.donate || [];
  const badge = (d) => `https://img.shields.io/badge/${encodeURIComponent(d.name).replace(/-/g, '--')}-${d.color}?style=for-the-badge&logo=${d.logo}&logoColor=${d.logoColor}`;
  const donate = donateList.length
    ? `## 💜 ${t.support}\n\n${t.supportText}\n\n<p align="center">\n${donateList.map((d) => `  <a href="${d.url}"><img alt="${d.name}" src="${badge(d)}"></a>`).join('\n')}\n</p>\n\n`
    : '';
  return `<div align="center">

<img src="${base}assets/brand/banner.png" width="100%" alt="Camora: ${t.tagline}">

  ${badges}

${langLinks}

</div>

${dirOpen}${t.intro}

_${t.aiNote}_

<p align="center">
  ${screens}
</p>

## ${t.features}

| | | |
|---|---|---|
${feats}

## 📥 ${t.get}

${t.getText}

${t.apk}

**${t.website}:** ${site}

## 📺 ${t.stream}

| ${t.streamCols[0]} | ${t.streamCols[1]} |
|---|---|
${t.streamRows.map(([a, b]) => `| ${a} | ${b} |`).join('\n')}

## 🔧 ${t.hw}

${t.hwText}

## 🛠️ ${t.build}

${t.buildText}
${dirClose}
\`\`\`bash
git clone ${repoUrl}.git
cd ${pub.repo}
./gradlew assembleDebug
adb install -r app/build/outputs/apk/full/debug/app-full-debug.apk
\`\`\`

${dirOpen}## 📚 ${t.docs}

${t.docList.map(([f, d]) => `- [${f}](${base}${f}): ${d}`).join('\n')}

## 🔒 ${t.privacy}

${t.privacyText} [${t.privacyLink}](${site}${lang === 'he' ? 'he/' : ''}privacy.html)

${donate}## 🤝 ${t.contribute}

${t.contributeText}

## 📄 ${t.license}

${t.licenseText}

${lang === 'he'
  ? 'נוצר על ידי Solvaris · [עוד משחקים, תוספים וכלים](https://solvaris-website.pages.dev/he/)'
  : 'Made by Solvaris · [More games, extensions and tools](https://solvaris-website.pages.dev)'}
${dirClose}`;
}

fs.mkdirSync(path.join(outDir, 'docs', 'readme'), { recursive: true });
for (const [code, , file] of langs) fs.writeFileSync(path.join(outDir, file), readme(code));
console.log(`wrote ${langs.length} READMEs to ${outDir}`);
