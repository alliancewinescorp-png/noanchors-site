/**
 * NO ANCHORS — Zero-Cookie Bilingual Engine (English / Español)
 * Stores user preference in localStorage (zero cookies, zero network requests).
 * Supports ?lang=en or ?lang=es query params and browser language auto-detection.
 */
(function () {
  const STORAGE_KEY = 'no_anchors_lang';
  const SUPPORTED = ['en', 'es'];

  function detectInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = (params.get('lang') || '').toLowerCase().slice(0, 2);
      if (SUPPORTED.includes(q)) {
        try { localStorage.setItem(STORAGE_KEY, q); } catch {}
        return q;
      }
    } catch {}

    try {
      const saved = (localStorage.getItem(STORAGE_KEY) || '').toLowerCase().slice(0, 2);
      if (SUPPORTED.includes(saved)) return saved;
    } catch {}

    try {
      const navLang = (navigator.language || (navigator.languages && navigator.languages[0]) || 'en')
        .toLowerCase()
        .slice(0, 2);
      if (navLang === 'es') return 'es';
    } catch {}

    return 'en';
  }

  let currentLang = detectInitialLang();

  /* ===========================
     1. SHARED UI STRINGS (EN / ES)
     =========================== */
  const UI = {
    en: {
      'nav.home': 'Home',
      'nav.words': 'Words',
      'nav.gallery': 'Gallery',
      'nav.music': 'My Tunes',
      'nav.paintings': 'My Oil Paintings',
      'nav.apps': 'Apps & Utilities',
      'nav.about': 'About',
      'nav.howl': 'Howl',
      'nav.private': 'Private',
      'nav.privateFull': 'Private Vault (Owner Only)',
      'nav.privateTitle': 'Private Personal Vault',
      'nav.privacy': 'Privacy Policy',
      'nav.menuToggle': 'Toggle navigation menu',
      'nav.primaryAria': 'Primary navigation',
      'nav.mobileAria': 'Mobile navigation',
      'nav.langSwitchAria': 'Switch language',
      'footer.copy': '© {year} No Anchors — Personal Archive & Free Utilities.',
      'footer.hits': 'Page hits: {count}',

      // Howl contact form
      'howl.sent': 'Message sent — thanks for reaching out!',
      'howl.slowDown': 'Please take a moment before sending your message.',
      'howl.required': 'Please fill in your name, email, and message.',
      'howl.invalidEmail': 'Please enter a valid email address.',
      'howl.msgLength': 'Please write a message between 6 and 4,000 characters.',
      'howl.previewMode': 'Preview mode: message from {name} ({topic}) validated cleanly! When you deploy, add a free Web3Forms or Formspree URL in assets/data/site-data.js so messages arrive straight in your inbox.',
      'howl.sending': 'Sending...',
      'howl.sendBtn': 'Send Message',
      'howl.errorGeneric': 'Could not send right now. Please try again in a moment.',
      'howl.networkError': 'Network error while sending. Please check your connection.',

      // Words / Prose
      'prose.all': 'All',
      'prose.empty': 'No writings match that filter yet.',
      'prose.readMore': 'Read piece →',

      // Gallery
      'gal.cat.all': 'All',
      'gal.cat.travel': 'Travel',
      'gal.cat.windsurf': 'Windsurf',
      'gal.cat.food': 'Food',
      'gal.cat.wine': 'Wine',
      'gal.cat.beer': 'Beer',
      'gal.cat.videos': 'Videos',
      'gal.country.all': 'All Countries',
      'gal.country.spain': 'Spain',
      'gal.country.usa': 'USA',
      'gal.country.dominican-republic': 'Dominican Republic',
      'gal.theme.all': 'All Categories',
      'gal.theme.towns': 'Old Buildings & Towns',
      'gal.theme.nature': 'Hiking & Nature',
      'gal.theme.food': 'Food',
      'gal.allTrips': 'All Trips',
      'gal.archive': 'Archive',
      'gal.travelAlbum': 'Travel Album',
      'gal.collection': 'Collection',
      'gal.open': 'Open →',
      'gal.backCountries': '← Back to Countries',
      'gal.backAll': '← Back to All Albums',
      'gal.video': 'Video',
      'gal.videoUnsupported': 'Your browser does not support HTML5 video.',
      'gal.videoSoon': 'Video Coming Soon',
      'gal.videoSoonSub': 'Check back soon for new clips.',
      'gal.readyPhotos': 'Ready for your travel photos',
      'gal.photo1': 'photo',
      'gal.photoN': 'photos',
      'gal.video1': 'video',
      'gal.videoN': 'videos',
      'gal.clip1': 'clip',
      'gal.clipN': 'clips',
      'gal.trip1': 'trip',
      'gal.tripN': 'trips',
      'gal.item1': 'item',
      'gal.itemN': 'items',
      'gal.category1': 'category',
      'gal.categoryN': 'categories',
      'gal.albumCoverAlt': '{name} album cover',
      'gal.travelCoverAlt': '{name} travel album cover',

      // Apps Storefront
      'apps.filter.all': 'All Free Tools',
      'apps.filter.backup': 'Backup & Data',
      'apps.filter.utilities': 'Utilities',
      'apps.empty': 'More utilities coming soon — check back shortly.',
      'apps.runsOn': 'Runs on:',
      'apps.learnMore': 'Learn More →',
      'apps.coffeeAlert': 'Coffee tip link coming soon!\n\nOwner note: create a free Ko-fi.com, PayPal.me, or BuyMeACoffee.com link and paste it into coffeeUrl in assets/data/site-data.js.',

      // Private Portal
      'private.openCloud': 'Open My 1 TB Private Cloud →',
      'private.noNotes': 'No local scratch notes yet. Add one above to test.',
      'private.deleteNote': 'Delete note',
      'private.connectAlert': 'When you pick Hetzner Nextcloud or Backblaze B2, paste your private URL into assets/data/site-data.js (privateCloudUrl).',

      // Music Player
      'music.tracksReady': '{count} tracks ready',
      'music.selectTrack': 'Select a track to start listening',
      'music.trackCounter': 'Track {num} of {total}  •  {fmt}  •  {size}',
      'music.downloadFmt': 'Download {fmt}',
      'music.showingFiltered': 'Showing {shown} of {total} tracks',
      'music.showingAll': 'Showing all {total} original tracks',
      'music.noMatches': 'No tracks match your search.',
      'music.downloadTitle': 'Download {title} ({fmt})',
      'music.downloadAria': 'Download {title}',
      'music.play': 'Play',
      'music.pause': 'Pause',
      'music.shuffleOn': 'Shuffle: On',
      'music.shuffleOff': 'Shuffle: Off',
      'music.loadError': 'Could not load {file} — check R2 upload path',

      // Paintings
      'paintings.dropPhoto': 'Drop photo in'
    },

    es: {
      'nav.home': 'Inicio',
      'nav.words': 'Escritos',
      'nav.gallery': 'Galería',
      'nav.music': 'Mi Música',
      'nav.paintings': 'Mis Óleos',
      'nav.apps': 'Apps y Utilidades',
      'nav.about': 'Acerca de',
      'nav.howl': 'Aullido',
      'nav.private': 'Privado',
      'nav.privateFull': 'Bóveda Privada (Solo Propietario)',
      'nav.privateTitle': 'Bóveda Personal Privada',
      'nav.privacy': 'Política de Privacidad',
      'nav.menuToggle': 'Abrir o cerrar menú de navegación',
      'nav.primaryAria': 'Navegación principal',
      'nav.mobileAria': 'Navegación móvil',
      'nav.langSwitchAria': 'Cambiar idioma',
      'footer.copy': '© {year} No Anchors — Archivo Personal y Utilidades Gratuitas.',
      'footer.hits': 'Visitas: {count}',

      // Howl contact form
      'howl.sent': '¡Mensaje enviado — gracias por escribir!',
      'howl.slowDown': 'Por favor, espera un momento antes de enviar tu mensaje.',
      'howl.required': 'Por favor, completa tu nombre, correo electrónico y mensaje.',
      'howl.invalidEmail': 'Por favor, introduce una dirección de correo electrónico válida.',
      'howl.msgLength': 'Por favor, escribe un mensaje de entre 6 y 4.000 caracteres.',
      'howl.previewMode': 'Modo vista previa: ¡el mensaje de {name} ({topic}) se validó correctamente! Al publicar, añade una URL gratuita de Web3Forms o Formspree en assets/data/site-data.js para recibir mensajes directo en tu correo.',
      'howl.sending': 'Enviando...',
      'howl.sendBtn': 'Enviar Mensaje',
      'howl.errorGeneric': 'No se pudo enviar en este momento. Inténtalo de nuevo en unos instantes.',
      'howl.networkError': 'Error de red al enviar. Comprueba tu conexión.',

      // Words / Prose
      'prose.all': 'Todos',
      'prose.empty': 'Aún no hay escritos que coincidan con ese filtro.',
      'prose.readMore': 'Leer texto →',

      // Gallery
      'gal.cat.all': 'Todo',
      'gal.cat.travel': 'Viajes',
      'gal.cat.windsurf': 'Windsurf',
      'gal.cat.food': 'Comida',
      'gal.cat.wine': 'Vino',
      'gal.cat.beer': 'Cerveza',
      'gal.cat.videos': 'Videos',
      'gal.country.all': 'Todos los Países',
      'gal.country.spain': 'España',
      'gal.country.usa': 'EE. UU.',
      'gal.country.dominican-republic': 'República Dominicana',
      'gal.theme.all': 'Todas las Categorías',
      'gal.theme.towns': 'Pueblos y Edificios Antiguos',
      'gal.theme.nature': 'Senderismo y Naturaleza',
      'gal.theme.food': 'Comida',
      'gal.allTrips': 'Todos los Viajes',
      'gal.archive': 'Archivo',
      'gal.travelAlbum': 'Álbum de Viaje',
      'gal.collection': 'Colección',
      'gal.open': 'Abrir →',
      'gal.backCountries': '← Volver a Países',
      'gal.backAll': '← Volver a Todos los Álbumes',
      'gal.video': 'Video',
      'gal.videoUnsupported': 'Tu navegador no admite video HTML5.',
      'gal.videoSoon': 'Video Próximamente',
      'gal.videoSoonSub': 'Vuelve pronto para ver nuevos clips.',
      'gal.readyPhotos': 'Listo para tus fotos de viaje',
      'gal.photo1': 'foto',
      'gal.photoN': 'fotos',
      'gal.video1': 'video',
      'gal.videoN': 'videos',
      'gal.clip1': 'clip',
      'gal.clipN': 'clips',
      'gal.trip1': 'viaje',
      'gal.tripN': 'viajes',
      'gal.item1': 'elemento',
      'gal.itemN': 'elementos',
      'gal.category1': 'categoría',
      'gal.categoryN': 'categorías',
      'gal.albumCoverAlt': 'Portada del álbum {name}',
      'gal.travelCoverAlt': 'Portada del álbum de viaje {name}',

      // Apps Storefront
      'apps.filter.all': 'Todas las Herramientas',
      'apps.filter.backup': 'Respaldo y Datos',
      'apps.filter.utilities': 'Utilidades',
      'apps.empty': 'Más utilidades próximamente — vuelve pronto.',
      'apps.runsOn': 'Compatible con:',
      'apps.learnMore': 'Más Información →',
      'apps.coffeeAlert': '¡Enlace de donación próximamente!\n\nNota del propietario: crea un enlace gratuito en Ko-fi.com, PayPal.me o BuyMeACoffee.com y pégalo en coffeeUrl dentro de assets/data/site-data.js.',

      // Private Portal
      'private.openCloud': 'Abrir Mi Nube Privada de 1 TB →',
      'private.noNotes': 'Aún no hay notas locales. Añade una arriba para probar.',
      'private.deleteNote': 'Eliminar nota',
      'private.connectAlert': 'Cuando elijas Hetzner Nextcloud o Backblaze B2, pega tu URL privada en assets/data/site-data.js (privateCloudUrl).',

      // Music Player
      'music.tracksReady': '{count} temas listos',
      'music.selectTrack': 'Selecciona un tema para empezar a escuchar',
      'music.trackCounter': 'Tema {num} de {total}  •  {fmt}  •  {size}',
      'music.downloadFmt': 'Descargar {fmt}',
      'music.showingFiltered': 'Mostrando {shown} de {total} temas',
      'music.showingAll': 'Mostrando los {total} temas originales',
      'music.noMatches': 'Ningún tema coincide con tu búsqueda.',
      'music.downloadTitle': 'Descargar {title} ({fmt})',
      'music.downloadAria': 'Descargar {title}',
      'music.play': 'Reproducir',
      'music.pause': 'Pausar',
      'music.shuffleOn': 'Aleatorio: Sí',
      'music.shuffleOff': 'Aleatorio: No',
      'music.loadError': 'No se pudo cargar {file} — revisa la ruta en R2',

      // Paintings
      'paintings.dropPhoto': 'Sube la foto en'
    }
  };

  /* ===========================
     2. DYNAMIC DATA TRANSLATIONS (ES)
     =========================== */
  const DATA_ES = {
    proseCategories: {
      'Life Unanchored': 'Vida sin Anclas',
      'Windsurf': 'Windsurf',
      'Reflections': 'Reflexiones'
    },

    prose: {
      'cutting-the-anchors': {
        title: 'Soltando las Anclas',
        category: 'Vida sin Anclas',
        readTime: '3 min de lectura',
        excerpt: 'Qué sucede cuando cierras tu negocio, te deshaces de lo superfluo y descubres que la libertad al principio impone un poco.',
        body: [
          'Cuando pasas décadas construyendo un negocio, tu agenda, tus posesiones y tu identidad se funden en una sola cosa. Te convences de que ese peso es estabilidad. Entonces un día cierras esa etapa, te jubilas y descubres lo silenciosa que se vuelve la habitación cuando ya nadie pide un presupuesto ni un envío.',
          'Desprenderse de la mayoría de las posesiones materiales —las anclas— suena romántico desde un escritorio. Vivirlo es una verdadera prueba. La incertidumbre es el precio de entrada, y rápidamente desmonta las excusas amables detrás de las que solemos escondernos.',
          'Ese es el verdadero sentido de No Anchors: descubrir quién eres cuando dejas de medirte por lo que tienes y empiezas a medirte por tu curiosidad, tu oficio y las historias que vale la pena recordar.'
        ]
      },
      'wind-water-and-gravity': {
        title: 'Viento, Agua y Gravedad',
        category: 'Windsurf',
        readTime: '2 min de lectura',
        excerpt: 'Lecciones de salir catapultado de la tabla — y por qué al día siguiente vuelves a aparejar la vela.',
        body: [
          'Nada te mantiene tan despierto como una racha cinco nudos más fuerte de lo que esperabas. Un segundo estás planeando sobre el chop limpio; al siguiente vuelas por los aires en la dirección equivocada.',
          'El windsurf enseña paciencia con fuerzas con las que no se puede negociar. Lees el agua, ajustas la postura, te cuelgas del arnés y sueltas en el instante exacto en que luchar deja de tener sentido.',
          'Puedes reemplazar este texto de ejemplo en assets/data/site-data.js por tus propias historias, diarios de viaje o ensayos en cualquier momento.'
        ]
      },
      'inventing-useful-things-in-retirement': {
        title: 'Inventar Cosas Útiles en la Jubilación',
        category: 'Reflexiones',
        readTime: '2 min de lectura',
        excerpt: 'Por qué crear pequeñas utilidades de software sin rodeos resultó ser el mejor antídoto contra el aburrimiento de la jubilación.',
        body: [
          'La gente te advierte sobre el aburrimiento después de cerrar un negocio. No se equivocan: solo puedes reorganizar el garaje unas cuantas veces antes de que tu mente empiece a buscar un verdadero reto.',
          'Crear pequeñas utilidades de escritorio calma exactamente esa inquietud. Sin presentaciones para inversores, sin suscripciones, sin menús recargados: solo una herramienta limpia que resuelve un problema molesto y se aparta del camino.',
          'Cada aplicación que publico en la sección Apps y Utilidades es gratis para descargar y usar. Si alguna te ahorra una tarde entera, habrá cumplido su propósito.'
        ]
      }
    },

    paintings: {
      'paint-promenade': {
        title: 'La Gran Vía Majadahonda',
        medium: 'Óleo sobre Lienzo',
        dimensions: 'Lienzo Original',
        year: 'Original',
        notes: 'Paseo arbolado bañado por el sol, farolas y transeúntes a lo largo de La Gran Vía en Majadahonda.'
      },
      'paint-winged-81': {
        title: 'Ángel Negro de Cabo Codera, Vzla',
        medium: 'Óleo sobre Lienzo',
        dimensions: 'Original Enmarcado',
        year: '1981',
        notes: 'Figura alada surrealista sobre Cabo Codera, Venezuela (1981).'
      },
      'paint-grapes-window': {
        title: 'Sombras Dobladas',
        medium: 'Óleo sobre Lienzo',
        dimensions: 'Original Enmarcado',
        year: 'Original',
        notes: 'Racimos de uvas carmesí con empaste en una cesta tejida junto a una ventana soleada y sombras superpuestas.'
      },
      'paint-palapas': {
        title: 'Los Canales, Vzla',
        medium: 'Óleo sobre Lienzo',
        dimensions: 'Miniatura Enmarcada',
        year: 'Original',
        notes: 'Playa costera con palapas de palma, cocoteros y un cabo lejano en Los Canales, Venezuela.'
      },
      'paint-still-life-84': {
        title: 'Deseo Frutal (Fruit Desire)',
        medium: 'Óleo sobre Lienzo',
        dimensions: 'Original Enmarcado',
        year: '1984',
        notes: 'Estudio al óleo sobre fondo oscuro de uvas, manzana, cítrico y ciruela (1984).'
      },
      'paint-connecticut': {
        title: 'Connecticut',
        medium: 'Óleo sobre Lienzo',
        dimensions: 'Estudio Original',
        year: 'Archivo',
        notes: 'Cálido follaje otoñal y ladera boscosa en Connecticut.'
      },
      'paint-groton': {
        title: 'Groton — Long Point, CT',
        medium: 'Óleo sobre Lienzo',
        dimensions: 'Estudio Original',
        year: 'Archivo',
        notes: 'Luz costera, rocas en la orilla y aguas tranquilas de la bahía en Groton-Long Point.'
      },
      'paint-long-key': {
        title: 'Long Key',
        medium: 'Óleo sobre Lienzo',
        dimensions: 'Estudio Original',
        year: 'Archivo',
        notes: 'Aguas turquesa poco profundas de los Cayos de Florida bajo cúmulos de verano en formación.'
      },
      'paint-headless': {
        title: 'Sin Cabeza (Headless)',
        medium: 'Óleo sobre Lienzo',
        dimensions: 'Estudio Original',
        year: 'Archivo',
        notes: 'Estudio de figura junto a las olas y la orilla.'
      },
      'paint-mental': {
        title: 'Mental',
        medium: 'Óleo sobre Lienzo',
        dimensions: 'Estudio Original',
        year: 'Archivo',
        notes: 'Un árbol solitario a orillas de un lago al crepúsculo, bajo nubes suaves y agua en calma.'
      },
      'paint-garden-olive': {
        title: 'Estudio de Olivo y Follaje de Jardín',
        medium: 'Óleo sobre Lienzo',
        dimensions: 'Lienzo Original',
        year: 'Original',
        notes: 'Estudio al aire libre con textura al óleo de follaje mediterráneo soleado y tonos tierra cálidos.'
      }
    },

    apps: {
      'sera-backup': {
        license: 'Gratuito (Freeware)',
        platform: 'Windows 10 / 11 + iPhone, iPad y Android',
        tagline: 'Deja de alquilar tu vida digital. Respaldos gratuitos, privados y verificados para tus carpetas de PC, discos externos y fotos del teléfono.',
        highlights: [
          'Libertad de elección — tus datos, tus discos, tus carpetas y tus horarios',
          'Cero costos recurrentes — gratis para siempre, sin suscripciones, niveles ni cargos ocultos',
          'Privacidad total — respaldos verificados para PC, discos externos y teléfonos; sin anuncios, cookies ni rastreo'
        ]
      },
      'warehouse-master': {
        license: 'Gratuito (Freeware)',
        platform: 'Windows 10 / 11 (x64) + Escáneres UPC / QR',
        tagline: 'Sé dueño de los datos de tu almacén. ERP local y gratuito para mayoristas, inventario, facturación con UPC/QR, costo puesto en almacén (COGS) y exportaciones a QuickBooks / IRS.',
        highlights: [
          'Base de datos SQLite 100% local — cero cuotas mensuales de ERP, cero cuentas, cero telemetría',
          'Escaneo de códigos UPC y QR (USB/Bluetooth, COM Serial, puente TCP) con precios por niveles e historial de reposición',
          'Costo puesto en almacén por envío, traslados multi-artículo, hojas de conteo físico y exportaciones a QuickBooks (.IIF/.CSV) e impuestos federales de EE. UU. (Form 1125-A)'
        ]
      },
      'clean-pdf': {
        license: 'Gratuito (MIT Código Abierto)',
        platform: 'Windows 10 / 11 (.exe Portátil) + Android Nativo (.apk)',
        tagline: 'Cero datos para nadie, punto. Estudio PDF 100% sin navegador, sin WebView y sin red para organizar, censurar quemando píxeles, firmar, limpiar metadatos y escanear.',
        highlights: [
          '100% sin navegador y sin red — sin WebView, sin cookies, sin extensiones y sin librerías de red importadas',
          'Censura Real Quemando Píxeles (200 DPI) — destruye físicamente el texto oculto seleccionable debajo de los cuadros negros',
          '6 herramientas integradas: Organizar y Unir, Censura Real, Firma y Sello Legal, Comprimir y Limpiar Metadatos, Escanear a PDF y Verificar y Seguridad (EN / ES)'
        ]
      },
      'clear-budget': {
        license: 'Gratuito (Código Abierto)',
        platform: 'Windows 10 / 11 (.exe Portátil) + Android Nativo (.apk)',
        tagline: 'Dueño de tus números. Presupuesto personal 100% local, sin nube y sin cookies con hoja P/L, 4 categorías de efectivo y conciliación de estados de cuenta.',
        highlights: [
          '100% bóveda JSON local — sin credenciales bancarias, sin Plaid, sin nube, sin cookies y sin suscripciones',
          'Hoja de Presupuesto P/L completa (Mensual, YTD y Anual) con desglose editable por categoría y exportación CSV',
          '4 categorías de efectivo individuales (Mano, Banco, Corretaje e IRA) + compras/ventas de acciones separadas para Corretaje e IRA'
        ]
      }
    },

    tripDates: {
      'October 2025': 'Octubre 2025',
      'June 2025': 'Junio 2025',
      'December 2024': 'Diciembre 2024',
      'Oct–Dec 2023': 'Oct–Dic 2023',
      'Earlier Archive': 'Archivo Anterior',
      'July 2014': 'Julio 2014',
      'Sep–Oct 2026': 'Sep–Oct 2026',
      'August 2026': 'Agosto 2026',
      'July 2026': 'Julio 2026',
      'June 2026': 'Junio 2026',
      'May 2026': 'Mayo 2026',
      'April 2026': 'Abril 2026',
      'March 2026': 'Marzo 2026',
      'February 2026': 'Febrero 2026',
      'January 2026': 'Enero 2026',
      'December 2025': 'Diciembre 2025',
      'November 2025': 'Noviembre 2025',
      'September 2025': 'Septiembre 2025',
      'January 2025': 'Enero 2025',
      'Oct–Dec 2024': 'Oct–Dic 2024'
    },

    galleryTitles: {
      'sp-town-1': 'Fortaleza de Piedra Castellana',
      'sp-town-2': 'Parroquia Histórica Española',
      'sp-town-3': 'Fachada de Arenisca Desgastada',
      'sp-town-4': 'Antiguo Puente de Arcos de Piedra',
      'sp-town-5': 'Paseo Matutino',
      'sp-town-6': 'Bulevar de Majadahonda',
      'sp-nat-1': 'Pasarela en el Bosque',
      'sp-nat-2': 'Sendero Forestal',
      'sp-nat-3': 'Cruce de Arroyo en la Sierra',
      'sp-nat-4': 'Sierra de Guadarrama',
      'sp-food-1': 'Paella Española Tradicional',
      'sp-food-2': 'Paella y Langostinos',
      'sp-food-3': 'Mariscos a la Plancha',
      'sp-food-4': 'Almuerzo al Sol en la Terraza',
      'us-town-1': 'Fuerte Costero Histórico',
      'us-town-2': 'Mirador de Cañones del Fuerte',
      'us-town-3': 'Silueta en la Fortaleza',
      'us-town-4': 'Baluarte de Piedra del Fuerte',
      'us-town-5': 'Bahía del Faro entre Bruma',
      'us-nat-1': 'Aguas Esmeralda del Golfo',
      'us-nat-2': 'Dunas Costeras y Avena Marina',
      'us-nat-3': 'Campamento bajo Encinos',
      'us-nat-4': 'Fuego sobre el Golfo',
      'us-nat-5': 'Pasarela hacia Arena Blanca',
      'us-nat-6': 'Atardecer en el Pinar',
      'us-nat-7': 'Horizonte Dorado',
      'us-nat-8': 'Última Luz sobre el Oleaje',
      'us-nat-9': 'Outer Banks, EE. UU.',
      'us-food-1': 'Desayuno de Carretera',
      'dr-nat-1': 'Arena Blanca y Botes Fondeados',
      'dr-nat-2': 'Turquesa del Caribe',
      'dr-nat-3': 'Bajo la Sombra Costera',
      'dr-nat-4': 'Sin Prisas, Sin Anclas',
      'dr-nat-5': 'Palmeras al Viento Alisio',
      'dr-nat-6': 'Cala Tranquila de Palmeras',
      'dr-nat-7': 'Costa Panorámica',
      'dr-nat-8': 'Acantilados Verdes entre Bruma',
      'dr-nat-9': 'Sombras de Palmera en la Arena',
      'dr-nat-10': 'Botes Pesqueros Amarrados',
      'dr-nat-11': 'Enmarcado por Ramas de Madera a la Deriva',
      'dr-nat-12': 'Caminando por el Banco de Arena',
      'ws-1': 'Planeo a Toda Velocidad',
      'ws-2': 'Sesión en Bogue Sound',
      'ws-3': 'Salto en Cabarete',
      'ws-4': 'Aparejando Frente al Resplandor',
      'ws-5': 'Surcando la Bahía',
      'ws-6': 'Horizonte Abierto',
      'ws-7': 'Jinete del Viento (Dream Rider)',
      'vd-1': 'Windsurf en el Chop (OBX)',
      'vd-2': 'Catapulta en OBX',
      'vd-3': 'Windsurf en OBX — Free Bird'
    },

    galleryCaptions: {
      'Sun-warmed medieval ramparts and round stone turrets against clear blue sky.': 'Murallas medievales bañadas por el sol y torreones circulares de piedra bajo un cielo azul despejado.',
      'Centuries-old stone bell tower overlooking a sunlit village square.': 'Campanario de piedra centenario dominando una soleada plaza de pueblo.',
      'Carved stone arches and afternoon shadows in old Castile.': 'Arcos de piedra tallada y sombras de la tarde en la vieja Castilla.',
      'Multi-arch stone bridge spanning quiet countryside.': 'Puente de piedra de múltiples arcos cruzando un paisaje tranquilo.',
      'Long tree shadows stretching down a quiet Spanish promenade.': 'Largas sombras de árboles extendiéndose por un tranquilo paseo español.',
      'Flower-lined pedestrian walkway beneath green summer canopies.': 'Paseo peatonal bordeado de flores bajo frondosas copas de verano.',
      'Shaded wooden crossing over a cool mountain creek.': 'Pasarela de madera a la sombra sobre un fresco arroyo de montaña.',
      'Two wheels paused along a pine-needle trail through the sierra.': 'Dos ruedas descansando en un sendero de agujas de pino por la sierra.',
      'Clear stream and dappled sunlight deep in the woods.': 'Arroyo cristalino y rayos de sol filtrándose en lo profundo del bosque.',
      'Snow-dusted peaks rising above crisp pine hills outside Madrid.': 'Cumbres nevadas alzándose sobre colinas de pinos a las afueras de Madrid.',
      'Golden saffron rice and seafood straight from the paella pan.': 'Arroz dorado con azafrán y mariscos recién salidos de la paellera.',
      'Freshly plated paella with grilled prawns and lemon.': 'Paella recién servida con langostinos a la plancha y limón.',
      'Seared seafood served piping hot on a wooden board.': 'Mariscos sellados servidos bien calientes sobre tabla de madera.',
      'Fresh burger, fries, and a cold glass on an outdoor table.': 'Hamburguesa fresca, papas fritas y una bebida fría en una mesa al aire libre.',
      'Weathered brick ramparts standing watch along the shore.': 'Murallas de ladrillo curtidas por el tiempo vigilando la costa.',
      'Historic coastal artillery looking out toward the open bay.': 'Artillería costera histórica apuntando hacia la bahía abierta.',
      'Iron cannon silhouetted against bright shimmering water.': 'Cañón de hierro recortado a contraluz sobre el agua brillante.',
      'Warm golden-hour light catching historic masonry walls.': 'Cálida luz de la hora dorada iluminando muros históricos de mampostería.',
      'Distant lighthouse rising softly through morning sea mist.': 'Faro lejano emergiendo suavemente entre la bruma marina de la mañana.',
      'Clear turquoise surf rolling gently onto pale coastal sand.': 'Oleaje turquesa cristalino rompiendo suavemente sobre arena clara.',
      'Windswept white dunes stretching beneath big Atlantic clouds.': 'Dunas blancas barridas por el viento bajo grandes nubes atlánticas.',
      'Simple camp pitched beneath shaded Southern coastal trees.': 'Campamento sencillo montado a la sombra de árboles costeros del sur.',
      'Vivid orange sunset glowing across calm shoreline water.': 'Intenso atardecer naranja reflejándose en las aguas tranquilas de la orilla.',
      'Wooden dune walk opening onto bright white sand and endless sky.': 'Pasarela de madera entre dunas abriéndose hacia arena blanca y cielo infinito.',
      'Rose-and-gold evening sky glowing behind tall coastal pines.': 'Cielo vespertino rosa y dorado brillando detrás de altos pinos costeros.',
      'Sun breaking through amber clouds over tranquil water.': 'El sol abriéndose paso entre nubes ámbar sobre aguas tranquilas.',
      'Soft golden dusk settling across rolling coastal waves.': 'Suave crepúsculo dorado cayendo sobre las olas costeras.',
      'Coastal sessions and open water on the Outer Banks.': 'Sesiones costeras y mar abierto en los Outer Banks.',
      'Hot coffee, waffle, and fresh fruit before hitting the highway.': 'Café caliente, gofre y fruta fresca antes de salir a la carretera.',
      'Powdery white beach and calm turquoise shallows in the Dominican Republic.': 'Playa de arena blanca fina y aguas turquesa tranquilas en República Dominicana.',
      'Glowing emerald-blue water stretching toward a palm-lined horizon.': 'Agua azul esmeralda luminosa extendiéndose hacia un horizonte de palmeras.',
      'Shaded seaside tree framing a bright bay dotted with fishing boats.': 'Árbol costero en sombra enmarcando una luminosa bahía salpicada de botes pesqueros.',
      'Feet up in the shade overlooking still Caribbean water.': 'Pies en alto a la sombra contemplando el mar Caribe en calma.',
      'Tall coconut palms standing against vivid blue Dominican skies.': 'Altos cocoteros recortados contra el intenso cielo azul dominicano.',
      'Leaning palms and driftwood along a peaceful curve of sand.': 'Palmeras inclinadas y madera a la deriva a lo largo de una tranquila curva de arena.',
      'Gentle waves lapping a palm-fringed bay with distant hills.': 'Olas suaves bañando una bahía rodeada de palmeras con colinas al fondo.',
      'Lush coastal cliffs rising above glassy turquoise shallows.': 'Frondosos acantilados costeros alzándose sobre aguas turquesa cristalinas.',
      'Bright Caribbean sun casting long palm silhouettes across the cove.': 'El brillante sol caribeño proyectando largas siluetas de palmeras sobre la cala.',
      'Wooden local boats resting along a sheltered white-sand point.': 'Botes locales de madera descansando en una punta protegida de arena blanca.',
      'Looking across crystal-clear reef water toward distant coastal ridges.': 'Vistas a través del agua cristalina del arrecife hacia crestas costeras lejanas.',
      'Shallow sandbar winding out into clear reef water.': 'Banco de arena poco profundo serpenteando hacia las aguas claras del arrecife.',
      'Locked in and flying across open Outer Banks water.': 'Enganchado al arnés y volando sobre las aguas abiertas de Outer Banks.',
      'Two sails tearing across Bogue Sound in clean wind.': 'Dos velas surcando Bogue Sound con viento limpio.',
      'High air above breaking Atlantic swell in Cabarete.': 'Gran salto sobre el oleaje del Atlántico en Cabarete.',
      'Setting the sail on sparkling Outer Banks chop.': 'Ajustando la vela sobre el chop brillante de Outer Banks.',
      'Leaning back into the harness across sunlit OBX water.': 'Colgado del arnés sobre las aguas soleadas de OBX.',
      'Solo sail out on wide water under summer trade clouds.': 'Vela solitaria en aguas abiertas bajo nubes de vientos alisios de verano.',
      'Monochrome windsurfing study from the Outer Banks.': 'Estudio monocromático de windsurf en los Outer Banks.',
      'Planing fast across sunlit Outer Banks chop.': 'Planeando rápido sobre el chop soleado de Outer Banks.',
      'When a sudden gust wins the argument on the Outer Banks.': 'Cuando una racha repentina gana la discusión en los Outer Banks.',
      'Full-speed Outer Banks windsurfing session.': 'Sesión de windsurf a toda velocidad en los Outer Banks.',
      'Southern Spain road trip series — watch on YouTube.': 'Serie de viaje por carretera por el sur de España — ver en YouTube.',
      'SUV camping build & Spain–Sagres prep — watch on YouTube.': 'Preparación de camperización SUV y ruta España–Sagres — ver en YouTube.',
      'Spain moments — watch on YouTube.': 'Momentos en España — ver en YouTube.',
      'Home cooking & recipe clip — watch on YouTube.': 'Clip de cocina casera y recetas — ver en YouTube.',
      'Mountain biking in Spain — watch on YouTube.': 'Ciclismo de montaña en España — ver en YouTube.',
      'Windsurfing action clip — watch on YouTube.': 'Clip de acción de windsurf — ver en YouTube.',
      'Craft beer tasting note — watch YouTube Short.': 'Nota de cata de cerveza artesanal — ver YouTube Short.',
      'Wine tasting note — watch YouTube Short.': 'Nota de cata de vino — ver YouTube Short.',
      'Dining & meals in Spain — watch on YouTube.': 'Gastronomía y comidas en España — ver en YouTube.',
      'Wine tasting note — watch on YouTube.': 'Nota de cata de vino — ver en YouTube.',
      'Hiking in Spain — watch on YouTube.': 'Senderismo en España — ver en YouTube.',
      'Historic Spanish town — watch on YouTube.': 'Pueblo histórico de España — ver en YouTube.',
      'US Fall 2024 road trip, biking & camping — watch on YouTube.': 'Viaje por carretera, bici y camping en EE. UU. Otoño 2024 — ver en YouTube.',
      'US Road Trip stop — watch on YouTube.': 'Parada de viaje por carretera en EE. UU. — ver en YouTube.'
    }
  };

  function t(key, vars) {
    const dict = UI[currentLang] || UI.en;
    let str = dict[key] !== undefined ? dict[key] : (UI.en[key] !== undefined ? UI.en[key] : key);
    if (vars && typeof str === 'string') {
      Object.keys(vars).forEach((k) => {
        str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
      });
    }
    return str;
  }

  function plural(count, singularKey, pluralKey) {
    return count === 1 ? t(singularKey) : t(pluralKey);
  }

  function translateProse(item) {
    if (currentLang !== 'es' || !item) return item;
    const ov = DATA_ES.prose[item.id];
    return {
      ...item,
      title: item.title_es || (ov && ov.title) || item.title,
      category: item.category_es || (ov && ov.category) || DATA_ES.proseCategories[item.category] || item.category,
      readTime: item.readTime_es || (ov && ov.readTime) || item.readTime,
      excerpt: item.excerpt_es || (ov && ov.excerpt) || item.excerpt,
      body: item.body_es || (ov && ov.body) || item.body
    };
  }

  function translateProseCategory(cat) {
    if (cat === 'All') return t('prose.all');
    if (currentLang !== 'es') return cat;
    return DATA_ES.proseCategories[cat] || cat;
  }

  function translatePainting(item) {
    if (currentLang !== 'es' || !item) return item;
    const ov = DATA_ES.paintings[item.id];
    return {
      ...item,
      title: item.title_es || (ov && ov.title) || item.title,
      medium: item.medium_es || (ov && ov.medium) || item.medium,
      dimensions: item.dimensions_es || (ov && ov.dimensions) || item.dimensions,
      year: item.year_es || (ov && ov.year) || item.year,
      notes: item.notes_es || (ov && ov.notes) || item.notes
    };
  }

  function translateApp(app) {
    if (currentLang !== 'es' || !app) return app;
    const ov = DATA_ES.apps[app.id];
    return {
      ...app,
      license: app.license_es || (ov && ov.license) || app.license,
      platform: app.platform_es || (ov && ov.platform) || app.platform,
      tagline: app.tagline_es || (ov && ov.tagline) || app.tagline,
      highlights: app.highlights_es || (ov && ov.highlights) || app.highlights
    };
  }

  function translateGalleryItem(item) {
    if (currentLang !== 'es' || !item) return item;
    return {
      ...item,
      title: item.title_es || DATA_ES.galleryTitles[item.id] || item.title,
      caption: item.caption_es || DATA_ES.galleryCaptions[item.caption] || item.caption,
      tripDateLabel: item.tripDateLabel_es || (item.tripDateLabel && DATA_ES.tripDates[item.tripDateLabel]) || item.tripDateLabel
    };
  }

  function translateTripDate(label) {
    if (!label) return t('gal.archive');
    if (currentLang !== 'es') return label;
    return DATA_ES.tripDates[label] || label;
  }

  /* ===========================
     3. STATIC PAGE DOM TRANSLATOR
     Snapshots English on first run so EN <-> ES toggling is 100% lossless.
     =========================== */
  let initialDocTitle = null;
  let initialMetaDesc = null;

  function getPageDict() {
    const pages = window.NO_ANCHORS_PAGE_I18N || {};
    const pageKey = (document.body && document.body.dataset.i18nPage) || '';
    return pages[pageKey] || {};
  }

  function applyPageTranslations() {
    document.documentElement.lang = currentLang;

    const dict = getPageDict();
    const isEs = currentLang === 'es';

    // Document title & meta description
    if (initialDocTitle === null) initialDocTitle = document.title;
    if (dict['__title__']) {
      document.title = isEs ? dict['__title__'] : initialDocTitle;
    }

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      if (initialMetaDesc === null) initialMetaDesc = metaDesc.getAttribute('content') || '';
      if (dict['__description__']) {
        metaDesc.setAttribute('content', isEs ? dict['__description__'] : initialMetaDesc);
      }
    }

    // Text content ([data-i18n])
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (el._i18nEnText === undefined) el._i18nEnText = el.textContent;
      if (isEs && dict[key] !== undefined) {
        el.textContent = dict[key];
      } else if (!isEs) {
        el.textContent = el._i18nEnText;
      }
    });

    // Rich HTML content ([data-i18n-html])
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      if (el._i18nEnHtml === undefined) el._i18nEnHtml = el.innerHTML;
      if (isEs && dict[key] !== undefined) {
        el.innerHTML = dict[key];
      } else if (!isEs) {
        el.innerHTML = el._i18nEnHtml;
      }
    });

    // Placeholders ([data-i18n-placeholder])
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (el._i18nEnPlaceholder === undefined) el._i18nEnPlaceholder = el.getAttribute('placeholder') || '';
      if (isEs && dict[key] !== undefined) {
        el.setAttribute('placeholder', dict[key]);
      } else if (!isEs) {
        el.setAttribute('placeholder', el._i18nEnPlaceholder);
      }
    });

    // Title attributes ([data-i18n-title])
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (el._i18nEnTitle === undefined) el._i18nEnTitle = el.getAttribute('title') || '';
      if (isEs && dict[key] !== undefined) {
        el.setAttribute('title', dict[key]);
      } else if (!isEs) {
        el.setAttribute('title', el._i18nEnTitle);
      }
    });

    // aria-label attributes ([data-i18n-aria])
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      if (el._i18nEnAria === undefined) el._i18nEnAria = el.getAttribute('aria-label') || '';
      if (isEs && dict[key] !== undefined) {
        el.setAttribute('aria-label', dict[key]);
      } else if (!isEs) {
        el.setAttribute('aria-label', el._i18nEnAria);
      }
    });

    // Lightbox zoom titles ([data-i18n-zoom-title])
    document.querySelectorAll('[data-i18n-zoom-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-zoom-title');
      if (el._i18nEnZoom === undefined) el._i18nEnZoom = el.dataset.zoomTitle || '';
      if (isEs && dict[key] !== undefined) {
        el.dataset.zoomTitle = dict[key];
      } else if (!isEs) {
        el.dataset.zoomTitle = el._i18nEnZoom;
      }
    });
  }

  function setLang(lang) {
    const next = SUPPORTED.includes(lang) ? lang : 'en';
    if (next === currentLang) return;
    currentLang = next;
    try { localStorage.setItem(STORAGE_KEY, next); } catch {}
    applyPageTranslations();
    window.dispatchEvent(new CustomEvent('noanchors:langchange', { detail: { lang: currentLang } }));
  }

  function getLang() {
    return currentLang;
  }

  window.NO_ANCHORS_I18N = {
    getLang,
    setLang,
    t,
    plural,
    translateProse,
    translateProseCategory,
    translatePainting,
    translateApp,
    translateGalleryItem,
    translateTripDate,
    applyPageTranslations
  };

  // Apply immediately when DOM is ready (script is placed at bottom of body)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyPageTranslations);
  } else {
    applyPageTranslations();
  }
})();
