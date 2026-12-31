export const BUSINESS_INFO = {
  name: 'Centro Fotocopiado SS',
  tagline: 'Inversiones & Servicios',
  whatsappNumber: '584121969318',
  whatsappDisplay: '+58 412-196-9318',
  email: 'centrofotocopiadoss@gmail.com',
  address: 'Calle Planta de Hielo, Sector Santa Ana, El Tigrito, Estado Anzoátegui, Venezuela',
  hours: 'Lunes a Viernes: 8:00 AM – 5:00 PM',
  coordinates: { lat: 8.900886, lng: -64.162167 },
  social: {
    instagram: 'https://www.instagram.com/centrofotocopiadoss/',
    facebook: 'https://www.facebook.com/profile.php?id=100079873474638',
  },
  forms: {
    printing: 'https://docs.google.com/forms/d/e/1FAIpQLSemrTyj2IuzM8qK6YAEbEPlsp-7QpI3JbMMFZgLZvsbkjDNnQ/viewform',
    support: 'https://docs.google.com/forms/d/e/1FAIpQLSeLbjqOlFc0IGigRQOldAdIZegQoqe2ykkvyTfFR7ZykTMHqg/viewform',
    academic: 'https://bit.ly/servicio_académico_ss',
  },
};

export const CATEGORIES = [
  { id: 'todos', label: 'Todos' },
  { id: 'impresiones', label: 'Impresiones' },
  { id: 'impresiones-premium', label: 'Impresiones Premium' },
  { id: 'tramites', label: 'Trámites en Línea' },
  { id: 'diseno', label: 'Diseño y Redacción' },
  { id: 'soporte', label: 'Soporte Técnico' },
  { id: 'plastificados', label: 'Plastificados' },
  { id: 'encuadernaciones', label: 'Encuadernaciones' },
  { id: 'descargas', label: 'Descargas Digitales' },
  { id: 'papeleria', label: 'Papelería' },
];

export const CATALOG_ITEMS = [
  // Impresiones (6)
  { id: 'imp-bn-carta', category: 'impresiones', name: 'Copia / Impresión B/N (Carta)', description: 'Blanco y negro en papel bond tamaño carta.', usd: 0.15, popular: true, image: '/images/hero-print-center.jpg' },
  { id: 'imp-bn-oficio', category: 'impresiones', name: 'Copia / Impresión B/N (Oficio)', description: 'Blanco y negro en papel tamaño oficio.', usd: 0.20, image: '/images/hero-print-center.jpg' },
  { id: 'imp-col-carta', category: 'impresiones', name: 'Copia / Impresión Color (Carta)', description: 'Color normal con calidad Epson EcoTank, tamaño carta.', usd: 0.25, image: '/images/hero-print-center.jpg' },
  { id: 'imp-col-oficio', category: 'impresiones', name: 'Copia / Impresión Color (Oficio)', description: 'Color normal con calidad Epson EcoTank, tamaño oficio.', usd: 0.30, image: '/images/hero-print-center.jpg' },
  { id: 'imp-full-carta', category: 'impresiones', name: 'Impresión Full Color (Carta)', description: 'Página completa a color, tamaño carta.', usd: 0.50, image: '/images/hero-print-center.jpg' },
  { id: 'imp-full-oficio', category: 'impresiones', name: 'Impresión Full Color (Oficio)', description: 'Página completa a color, tamaño oficio.', usd: 0.60, image: '/images/hero-print-center.jpg' },

  // Impresiones Premium (8)
  { id: 'prem-stickers', category: 'impresiones-premium', name: 'Impresión Stickers (Autoadhesivo Brillante A4)', description: 'Papel autoadhesivo brillante de alta definición.', usd: 2.50, popular: true, image: '/images/prod-stickers-fotos.jpg' },
  { id: 'prem-op-bn', category: 'impresiones-premium', name: 'Impresión B/N (Cartulina Opalina Carta)', description: 'Ideal para certificados, constancias y diplomas tamaño carta.', usd: 0.50, image: '/images/prod-cartulina-opalina.jpg' },
  { id: 'prem-op-col', category: 'impresiones-premium', name: 'Impresión Color (Cartulina Opalina Carta)', description: 'Cartulina opalina tamaño carta con impresión a color.', usd: 0.80, image: '/images/prod-cartulina-opalina.jpg' },
  { id: 'prem-op-full', category: 'impresiones-premium', name: 'Impresión Full Color (Opalina Carta)', description: 'Cartulina opalina tamaño carta a página completa.', usd: 1.00, image: '/images/prod-cartulina-opalina.jpg' },
  { id: 'prem-fondo-negro', category: 'impresiones-premium', name: 'Fondo Negro (Papel Fotográfico)', description: 'Impresión de títulos o documentos en fondo negro.', usd: 2.00, image: '/images/prod-cartulina-opalina.jpg' },
  { id: 'prem-foto-carta', category: 'impresiones-premium', name: 'Foto Tamaño Carta (Papel Foto)', description: 'Impresión fotográfica brillante tamaño carta.', usd: 2.00, image: '/images/prod-stickers-fotos.jpg' },
  { id: 'prem-foto-a4', category: 'impresiones-premium', name: 'Foto Tamaño A4 (Papel Foto)', description: 'Impresión fotográfica brillante tamaño A4.', usd: 2.00, image: '/images/prod-stickers-fotos.jpg' },
  { id: 'prem-carnet', category: 'impresiones-premium', name: '8 Fotos Tipo Carnet', description: 'Para cédula, pasaporte, constancias y carnets.', usd: 3.00, popular: true, image: '/images/prod-stickers-fotos.jpg' },

  // Trámites en Línea (2)
  { id: 'tram-basicos', category: 'tramites', name: 'Trámites Básicos', description: 'Citas de cédula (SAIME), actualización de RIF, antecedentes penales y planillas rápidas.', usd: 3.00, image: '/images/prod-tramites-digitales.jpg' },
  { id: 'tram-complejos', category: 'tramites', name: 'Trámites Complejos', description: 'Citas de pasaporte, recuperación de claves, creación de correos y apostillas.', usd: 5.00, image: '/images/prod-tramites-digitales.jpg' },

  // Diseño y Redacción (5)
  { id: 'dis-carta', category: 'diseno', name: 'Redacción Carta / Permiso', description: 'Redacción y formato profesional (solo diseño).', usd: 3.00, image: '/images/service-academico.jpg' },
  { id: 'dis-cv-act', category: 'diseno', name: 'Actualizar CV', description: 'Actualización de datos y diseño moderno de currículum.', usd: 5.00, image: '/images/service-academico.jpg' },
  { id: 'dis-cv-nuevo', category: 'diseno', name: 'Creación de CV desde cero', description: 'Elaboración completa y maquetación profesional.', usd: 10.00, image: '/images/service-academico.jpg' },
  { id: 'dis-post', category: 'diseno', name: 'Diseño Post / Historia', description: 'Arte visual listo para redes sociales (solo diseño).', usd: 5.00, image: '/images/service-academico.jpg' },
  { id: 'dis-tarjeta', category: 'diseno', name: 'Diseño Básico Tarjeta / Volante', description: 'Tarjetas de presentación o volantes promocionales.', usd: 8.00, image: '/images/service-academico.jpg' },

  // Soporte Técnico (10)
  { id: 'sop-form-basico', category: 'soporte', name: 'Formateo Básico (Sin respaldo)', description: 'Reinstalación limpia del sistema operativo.', usd: 15.00, image: '/images/service-soporte.jpg' },
  { id: 'sop-form-completo', category: 'soporte', name: 'Formateo Completo (Con respaldo)', description: 'Reinstalación con respaldo previo de tu información.', usd: 25.00, image: '/images/service-soporte.jpg' },
  { id: 'sop-rec-32', category: 'soporte', name: 'Recuperación de Datos (Hasta 32 GB)', description: 'Recuperación en pendrives y memorias USB/SD.', usd: 5.00, image: '/images/service-soporte.jpg' },
  { id: 'sop-rec-hd', category: 'soporte', name: 'Recuperación de Datos (Disco Duro)', description: 'Discos duros internos o externos.', usd: 15.00, image: '/images/service-soporte.jpg' },
  { id: 'sop-optimizacion', category: 'soporte', name: 'Optimización / PC Lenta', description: 'Limpieza y ajuste de rendimiento para tu computadora.', usd: 10.00, image: '/images/service-soporte.jpg' },
  { id: 'sop-virus', category: 'soporte', name: 'Limpieza de Virus + Antivirus', description: 'Eliminación de malware e instalación de antivirus.', usd: 10.00, image: '/images/service-soporte.jpg' },
  { id: 'sop-programas', category: 'soporte', name: 'Instalación de Programas (Office / Diseño)', description: 'Office, Photoshop, AutoCAD y software académico.', usd: 5.00, image: '/images/service-soporte.jpg' },
  { id: 'sop-impresora', category: 'soporte', name: 'Configuración de Impresora / Drivers', description: 'Instalación y configuración remota de impresoras.', usd: 5.00, image: '/images/service-soporte.jpg' },
  { id: 'sop-licencias', category: 'soporte', name: 'Activación Windows / Licencias', description: 'Configuración y activación de sistema y programas.', usd: 5.00, image: '/images/service-soporte.jpg' },
  { id: 'sop-revision', category: 'soporte', name: 'Revisión / Otro Problema de Software', description: 'Diagnóstico y solución remota vía AnyDesk.', usd: 5.00, image: '/images/service-soporte.jpg' },

  // Plastificados (3)
  { id: 'plas-carnet', category: 'plastificados', name: 'Plastificado Carnet / Cédula', description: 'Protege tus documentos pequeños contra humedad y desgaste.', usd: 0.50, popular: true, image: '/images/prod-plastificado-encuadernado.jpg' },
  { id: 'plas-carta', category: 'plastificados', name: 'Plastificado Carta', description: 'Laminado protector para hojas tamaño carta.', usd: 1.50, image: '/images/prod-plastificado-encuadernado.jpg' },
  { id: 'plas-oficio', category: 'plastificados', name: 'Plastificado Oficio', description: 'Laminado protector para hojas tamaño oficio.', usd: 2.00, image: '/images/prod-plastificado-encuadernado.jpg' },

  // Encuadernaciones (2)
  { id: 'enc-basico', category: 'encuadernaciones', name: 'Encuadernado Básico (Hasta 50 hojas)', description: 'Espiral resistente con tapas protectoras.', usd: 1.50, image: '/images/prod-plastificado-encuadernado.jpg' },
  { id: 'enc-portada', category: 'encuadernaciones', name: 'Encuadernado + Portada Plastificada', description: 'Acabado profesional con portada protegida.', usd: 2.50, image: '/images/prod-plastificado-encuadernado.jpg' },

  // Descargas Digitales (3)
  { id: 'desc-mp3', category: 'descargas', name: 'Descarga de Canción (MP3)', description: 'Descarga individual por canción.', usd: 0.10, image: '/images/prod-tramites-digitales.jpg' },
  { id: 'desc-mp4', category: 'descargas', name: 'Descarga de Video (MP4)', description: 'Descarga individual por video.', usd: 0.20, image: '/images/prod-tramites-digitales.jpg' },
  { id: 'desc-memoria', category: 'descargas', name: 'Llenado de Memoria (por 1 GB)', description: 'Música, videos o archivos en tu pendrive o memoria.', usd: 1.00, image: '/images/prod-tramites-digitales.jpg' },

  // Papelería (6)
  { id: 'pap-funda', category: 'papeleria', name: 'Funda Protectora (Unidad)', description: 'Funda plástica transparente perforada.', usd: 0.30, image: '/images/prod-fundas-protectoras.jpg' },
  { id: 'pap-funda-2x', category: 'papeleria', name: 'Funda Protectora (Promo 2x)', description: 'Llévate 2 fundas protectoras a mejor precio.', usd: 0.50, popular: true, image: '/images/prod-fundas-protectoras.jpg' },
  { id: 'pap-carp-carta', category: 'papeleria', name: 'Carpeta Marrón (Carta)', description: 'Carpeta manila marrón tamaño carta.', usd: 0.80, image: '/images/prod-carpetas-sobres.jpg' },
  { id: 'pap-carp-oficio', category: 'papeleria', name: 'Carpeta Marrón (Oficio)', description: 'Carpeta manila marrón tamaño oficio.', usd: 1.00, image: '/images/prod-carpetas-sobres.jpg' },
  { id: 'pap-sobre-carta', category: 'papeleria', name: 'Sobre Manila (Carta)', description: 'Sobre manila resistente tamaño carta.', usd: 0.50, image: '/images/prod-carpetas-sobres.jpg' },
  { id: 'pap-sobre-oficio', category: 'papeleria', name: 'Sobre Manila (Oficio)', description: 'Sobre manila resistente tamaño oficio.', usd: 0.60, image: '/images/prod-carpetas-sobres.jpg' },
];

export const TESTIMONIALS = [
  {
    name: 'Adriana',
    role: 'Cliente frecuente',
    quote: 'Excelente servicio. Muy confiable y con resultados impecables en cada entrega.',
  },
  {
    name: 'María González',
    role: 'Estudiante universitaria',
    quote: 'Súper responsables y puntuales. Me ayudaron con mi impresión y el formato de mi trabajo sin contratiempos.',
  },
  {
    name: 'Ana Paula',
    role: 'Cliente de soporte y copistería',
    quote: 'Atención rápida por WhatsApp y excelente calidad de impresión. 100% recomendados.',
  },
];

export const FAQ_GROUPS = {
  soporte: {
    label: 'Soporte Técnico Remoto',
    items: [
      {
        q: '¿Cómo funciona el soporte técnico a distancia?',
        a: 'Es muy sencillo y seguro. Utilizamos programas de conexión remota como AnyDesk. Tú nos proporcionas un código temporal y nosotros ingresamos a tu equipo para repararlo mientras observas en tu pantalla todo lo que hacemos. Al cerrar el programa, perdemos el acceso de inmediato.',
      },
      {
        q: 'Mi computadora no enciende o tiene la pantalla rota, ¿pueden arreglarla?',
        a: 'No. Nuestro servicio remoto es exclusivamente de software (programas, virus, drivers y configuraciones). No realizamos reparaciones físicas (hardware) como cambios de pantalla, teclados dañados o fallas eléctricas.',
      },
      {
        q: '¿Mis archivos personales y fotos están seguros durante la revisión?',
        a: 'Totalmente. Respetamos tu privacidad al 100%. Sin embargo, siempre recomendamos realizar una copia de seguridad (backup) de tus archivos más importantes antes de cualquier intervención técnica, especialmente si el equipo está infectado con virus agresivos.',
      },
      {
        q: 'Mi PC está muy lenta, ¿necesita limpieza de virus o solo optimización?',
        a: 'Nosotros hacemos el diagnóstico previo. Nos conectamos, evaluamos si la lentitud se debe a virus/malware, falta de mantenimiento o configuración del sistema operativo, y aplicamos la solución adecuada.',
      },
      {
        q: '¿Instalan programas específicos como Office, Photoshop o AutoCAD?',
        a: 'Sí. Realizamos la descarga, instalación y configuración del software que necesites para trabajar o estudiar, dejándolo listo para usar.',
      },
      {
        q: 'Compré una impresora y no sé cómo instalarla, ¿pueden ayudarme?',
        a: '¡Claro que sí! Nos conectamos a tu equipo y nos encargamos de buscar e instalar los controladores (drivers) exactos para tu modelo de impresora, dejándola configurada para imprimir y escanear sin problemas.',
      },
      {
        q: '¿Qué sucede si mi Windows me pide activación o una licencia?',
        a: 'Solucionamos los avisos de activación en Windows y bloqueos en programas de Office, aplicando las configuraciones necesarias para que tu sistema trabaje de forma fluida.',
      },
      {
        q: '¿Qué pasa si no logran solucionar mi problema de software?',
        a: 'Nuestra política es transparente: si tras la evaluación determinamos que el problema no puede resolverse de forma remota o requiere un técnico físico, te lo informaremos con total honestidad. Además, cuentas con 48 horas de garantía de re-revisión sin costo por la misma falla.',
      },
    ],
  },
  academico: {
    label: 'Asesoría Académica',
    items: [
      {
        q: '¿Es legal contratar este servicio de asesoría académica?',
        a: 'Absolutamente. Nuestro servicio funciona como consultoría académica, tutoría y corrección editorial. Proporcionamos orientación, corrección de estilo, búsquedas bibliográficas y adecuación a normas (APA, UPEL, Vancouver, Chicago). El uso ético del material es responsabilidad del estudiante.',
      },
      {
        q: '¿Cómo garantizan que no habrá plagio?',
        a: 'Todos los documentos se trabajan desde cero con rigor académico. Antes de la entrega los verificamos con herramientas de detección de plagio y te adjuntamos el informe de originalidad.',
      },
      {
        q: '¿Puedo hablar directamente con mi asesor y solicitar correcciones?',
        a: 'Sí, mantenemos comunicación fluida por WhatsApp protegiendo siempre tu confidencialidad. Además, incluimos correcciones gratuitas dentro de los 15 días continuos posteriores a la entrega basadas en tus instrucciones iniciales o las observaciones de tu tutor.',
      },
    ],
  },
  impresiones: {
    label: 'Impresiones y Pagos',
    items: [
      {
        q: '¿Qué métodos de pago aceptan y cómo se calculan los precios en bolívares?',
        a: 'Aceptamos Pago Móvil (Provincial, Exterior y Bancamiga), Transferencias Bancarias, Binance (USDT), PayPal (+ comisión) y Efectivo en sede. Todos los montos en bolívares se calculan a la tasa oficial del BCV del día.',
      },
      {
        q: '¿Cómo envío mis archivos para imprimir y dónde los retiro?',
        a: 'Puedes enviarnos tus archivos PDF, Word, Excel, PowerPoint o imágenes mediante nuestro formulario de impresión o directamente por WhatsApp. Luego puedes retirar tu pedido listo en nuestra sede en El Tigrito (Sector Santa Ana) o solicitar delivery con costo adicional.',
      },
      {
        q: '¿Qué sucede con mis archivos después de imprimirlos?',
        a: 'Tus documentos se manejan con estricta confidencialidad y se eliminan de nuestros registros y almacenamiento a los 15 días tras la entrega del trabajo.',
      },
    ],
  },
};
