# Cubanitos Magnéticos 🧲

Sitio web estático, cartelería digital para tablet/TV y cartel imprimible para el emprendimiento ambulante **Cubanitos Magnéticos** (Pigüé, Partido de Saavedra y región): cubanitos de dulce de leche ($1.000), cubanitos bañados en chocolate ($1.500), licuados frescos y servicio para eventos privados.

Funciona abriendo los archivos HTML o publicándolo gratis en **Vercel**, **Cloudflare Pages** o **GitHub Pages**, y está preparado para conectarse de forma opcional con **Supabase (plan gratuito)** si querés gestionar agenda, cupones de un solo uso y tarjeta de sellos sin posibilidad de hackeo desde el navegador.

---

## Estructura del proyecto

- `index.html`: Página principal (hero, próximas paradas con mapa y `.ics`, productos y precios reales, Ruleta Magnética física, eventos privados, galería/Club Magnético y FAQ).
- `eventos.html`: Paquetes para eventos privados y formulario conectado directo a WhatsApp (`+54 9 2923 42-2060`) y Email (con respaldo opcional en Supabase).
- `promo.html`: Página de **Ruleta Magnética y Promos** presenciales en el carrito (sin sorteo manipulable en el navegador) + verificador oficial de cupones vía Supabase RPC cuando se activa.
- `pantalla.html`: Modo cartelería digital (TV/tablet) con rotación automática cada 8 s, reloj en vivo, indicador *"Ahora estamos en"*, QR al sitio y recarga cada 5 minutos.
- `cartel-qr.html`: Herramienta interna (sin enlace en el menú público) para imprimir un cartel A4 con QR al sitio y QR directo al WhatsApp del carrito.
- `data/config.js`: Datos del negocio (WhatsApp `5492923422060`, Instagram `@anabelfoissac`, Facebook, productos/precios, paquetes, premios de la ruleta física y credenciales opcionales de Supabase / Google Sheets).
- `data/agenda.js`: Listado local de paradas y eventos.
- `supabase/schema.sql`: Esquema PostgreSQL + Row Level Security (RLS) + funciones RPC atómicas anti-hackeo para Supabase Free Tier.
- `contenido-redes/`: Inventario y descargas de redes sociales.
- `docs/`: `guia-de-marca.md` y `estudio-de-mercado.md`.
- `servidor.ps1`: Servidor local en PowerShell (`http://localhost:8080/`) para probar en tu compu.

---

## 1. Datos ya configurados (`data/config.js`)

- **WhatsApp:** `5492923422060` (`https://wa.me/5492923422060`) — enlazado en cada mención y botón de WhatsApp del sitio.
- **Instagram:** `https://www.instagram.com/anabelfoissac/`
- **Facebook:** `https://www.facebook.com/anabel.foissac`
- **Productos:**
  - Cubanito Clásico de Dulce de Leche: **$1.000 c/u**
  - Cubanito Bañado en Chocolate: **$1.500 c/u**
  - Media Docena y Docena (consultar promo)
  - Licuados Frescos (consultar sabores y precios)

---

## 2. Cómo mantener actualizada la agenda (3 opciones gratuitas)

1. **Opción rápida (sin cuentas extra):** Editá `data/agenda.js`. Las fechas pasadas se ocultan solas.
2. **Opción Google Sheets:** Publicá una planilla como CSV y pegá la URL en `agendaSheetCsvUrl` dentro de `data/config.js`.
3. **Opción Supabase (recomendada si además querés cupones/sellos anti-hackeo):**
   - Creá un proyecto gratis en [supabase.com](https://supabase.com).
   - En *Authentication → Sign In / Providers → Email*, desactivá *"Allow new users to sign up"* para que nadie externo pueda crear cuentas.
   - En *Authentication → Users*, creá el usuario de Anabel y copiá su `UUID`.
   - Ejecutá `supabase/schema.sql` en el *SQL Editor* de Supabase y registrá el UUID en `public.admins`.
   - Pegá `supabaseUrl` y `supabaseAnonKey` en `data/config.js`.
   - Automáticamente: la web leerá las paradas en vivo desde `public.paradas`, el formulario de eventos respaldará consultas en `public.consultas_eventos`, y en `promo.html` se habilitará el verificador de cupones oficiales (`verificar_cupon`), donde **solo Anabel autenticada** puede emitir o marcar cupones como canjeados.

---

## 3. Cómo probarlo en Windows

```powershell
powershell -ExecutionPolicy Bypass -File .\servidor.ps1
```
Luego abrí `http://localhost:8080/`.

---

## 4. Pendientes a confirmar con tu mamá

- [ ] Precio exacto de media docena, docena y licuados en `data/config.js`.
- [ ] Precios finales de los paquetes de eventos en `data/config.js`.
- [ ] Paradas reales de la semana en `data/agenda.js` (o en Supabase).
- [ ] Fotos reales del carrito, cubanitos y licuados para la galería y testimonios reales.
- [ ] Completar `siteUrl` en `data/config.js` una vez publicada la web en Vercel / Cloudflare Pages / GitHub Pages.
