window.CM_CONFIG = {
  nombre: 'Cubanitos Magnéticos',
  ciudad: 'Pigüé, Partido de Saavedra',
  // Número oficial en formato internacional sin +, espacios ni guiones
  whatsapp: '5492923422060',
  whatsappChannelUrl: '',
  instagramUrl: 'https://www.instagram.com/anabelfoissac/',
  facebookUrl: 'https://www.facebook.com/anabel.foissac',
  email: 'hola@cubanitosmagneticos.com',
  // Completar con la URL pública definitiva al subir la web (ej. https://cubanitos-magneticos.vercel.app)
  siteUrl: '',
  // Opcional 1: pegá acá el link CSV de Google Sheets ("Archivo -> Compartir -> Publicar en la web -> CSV")
  agendaSheetCsvUrl: '',
  // Opcional 2 (gratis y anti-hackeo): credenciales públicas de tu proyecto Supabase (ver supabase/schema.sql)
  supabaseUrl: '',
  supabaseAnonKey: '',

  mediosDePago: [
    'Efectivo',
    'Transferencia bancaria',
    'Mercado Pago (QR y Link de pago)'
  ],

  sabores: [
    {
      nombre: 'Cubanito Clásico de Dulce de Leche',
      emoji: '🥐',
      descripcion: 'Oblea bien crocante recién rellena al momento con puro dulce de leche.',
      precio: '$1.000 c/u'
    },
    {
      nombre: 'Cubanito Bañado en Chocolate',
      emoji: '🍫',
      descripcion: 'Relleno generoso de dulce de leche y cubierto con baño de chocolate.',
      precio: '$1.500 c/u'
    },
    {
      nombre: 'Media Docena y Docena',
      emoji: '🎁',
      descripcion: 'Llevá surtidos de dulce de leche y chocolate para el mate o para compartir en familia.',
      precio: 'Consultar promo en el carrito'
    },
    {
      nombre: 'Licuados Frescos',
      emoji: '🥤',
      descripcion: 'Licuados bien fríos hechos al momento, ideales para acompañar tus cubanitos en la plaza o feria.',
      precio: 'Consultar sabores y precios en el carrito'
    }
  ],

  paquetes: [
    {
      id: 'chispa',
      nombre: 'Paquete "Chispa" (Mini / Cumple)',
      invitados: '25 a 40 personas',
      descripcion: 'Ideal para cumpleaños infantiles y reuniones familiares íntimas.',
      incluye: [
        '60 cubanitos recién rellenos al momento (40 de dulce de leche + 20 bañados en chocolate)',
        'Carrito montado + 1 operador durante 1 h 30 min',
        'Ruleta Magnética física en el carrito o imanes souvenir de regalo'
      ],
      precio: '$95.000 a $120.000 ARS (orientativo · a confirmar)'
    },
    {
      id: 'atraccion',
      nombre: 'Paquete "Atracción" (Fiesta / 15 años)',
      invitados: '60 a 100 personas',
      descripcion: 'El más elegido para fiestas de 15, comuniones, egresados y eventos escolares.',
      incluye: [
        '130 cubanitos surtidos (dulce de leche y bañados en chocolate) rellenos en vivo',
        'Opción de sumar barra de licuados frescos a pedido',
        'Carrito iluminado + Ruleta Magnética física interactiva por 2 horas'
      ],
      precio: '$190.000 a $240.000 ARS (orientativo · a confirmar)'
    },
    {
      id: 'polo',
      nombre: 'Paquete "Polo Magnético" (Casamientos / XL)',
      invitados: '120 a 200+ personas',
      descripcion: 'Servicio completo para casamientos, fiestas masivas y eventos empresariales.',
      incluye: [
        '250 cubanitos surtidos de dulce de leche y chocolate + barra móvil completa por 2 h 30 min',
        'Opción de barra de licuados y hasta 50 imanes personalizados con fecha o logo',
        'Operadores uniformados y documentación lista para salones y empresas'
      ],
      precio: '$360.000 a $440.000 ARS (orientativo · a confirmar)'
    }
  ],

  // Premios de la Ruleta Magnética FÍSICA en el carrito (100% presencial, sin hacks)
  // Todos los premios están pensados sobre combos o productos reales (dulce de leche $1.000, chocolate $1.500 y licuados).
  promos: [
    {
      id: 'upgrade-choco',
      corto: 'Clásico a Choco',
      titulo: 'Upgrade a Chocolate GRATIS',
      detalle: 'Pagás un cubanito de dulce de leche ($1.000) y te llevás uno bañado en chocolate ($1.500).',
      color: '#FFC61A'
    },
    {
      id: 'combo-licuado',
      corto: '$500 OFF Licuado',
      titulo: '$500 OFF en Combo Licuado',
      detalle: 'Descuento inmediato llevando 1 licuado fresco + 2 cubanitos a elección.',
      color: '#5CC8F5'
    },
    {
      id: 'segundo-50',
      corto: '2do al 50%',
      titulo: '2do cubanito clásico al 50%',
      detalle: 'Llevando 2 cubanitos de dulce de leche, el segundo te queda en $500.',
      color: '#F7931E'
    },
    {
      id: 'regalo-media',
      corto: '+1 en x6',
      titulo: '+1 Clásico GRATIS en Media Docena',
      detalle: 'Llevando media docena surtida, te sumamos 1 cubanito de dulce de leche de regalo.',
      color: '#E5322D'
    },
    {
      id: 'iman',
      corto: 'Imán Regalo',
      titulo: '¡Imán Magnético de regalo!',
      detalle: 'Te llevás nuestro imán coleccionable para pegar en la heladera.',
      color: '#9BE564'
    },
    {
      id: 'evento-off',
      corto: 'Bonus Eventos',
      titulo: 'Descuento para tu próximo evento',
      detalle: 'Pedí tu código en el carrito y usalo al reservar cumpleaños, 15 años o fiestas.',
      color: '#C79BFF'
    }
  ]
};
