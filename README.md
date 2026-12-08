# Boletería · Una Hermosa Navidad

Son tres programas que comparten los mismos datos y se sincronizan entre sí:

1. **Reserva tu boleta** (`/registro/`): la página pública a la que lleva el QR del volante. La persona escoge sus sillas en el mapa, ve el subtotal (Platea $40.000, Balcón $30.000), elige cómo pagar (transferencia, Nequi o efectivo) y descarga **un solo PDF con todas sus boletas**. Ahí no se ve quién ocupó las demás sillas.
2. **Ventas** (`/ventas/`): para ti y tu equipo, con inicio de sesión. Vender, consultar, marcar pagos y reenviar boletas por WhatsApp. Las reservas hechas desde la página pública aparecen marcadas como **web** y con estado **falta pago**, hasta que confirmes el pago.
3. **Puerta** (`/puerta/`): para el iPhone de la entrada. Escanea el QR y muestra el nombre, el estado, la zona y el mini mapa, y desde ahí se registra el ingreso.

---

## 0. Probar ya, sin configurar nada (modo demo)

Si `shared/config.js` todavía dice `PEGAR_AQUI`, las apps funcionan en **modo demo**. En ese modo los datos se guardan solo en el navegador donde las abres, así que sirve para ensayar, pero no sincroniza entre celulares. La cámara solo funciona con `https`, y GitHub Pages lo trae.

---

## 1. Firebase (base de datos + inicio de sesión) · unos 15 minutos

1. Entra a <https://console.firebase.google.com> con tu cuenta de Google y toca **Crear proyecto**. Ponle, por ejemplo, `boleteria-navidad`. Google Analytics no hace falta.
2. **Firestore:** en el menú, ve a *Compilación → Firestore Database → Crear base de datos*.
   - Ubicación: `southamerica-east1` (São Paulo) o la que te sugiera.
   - Modo: **producción**.
3. **Reglas de seguridad:** en Firestore, abre la pestaña **Reglas** y pega el contenido del archivo `firestore.rules` de esta carpeta. **Cada vez que actualices la app, vuelve a pegar este archivo**: la versión con página pública trae reglas nuevas. **Cambia los correos** por el tuyo y los de tus ayudantes (en minúsculas). Toca **Publicar**.
4. **Inicio de sesión:** ve a *Compilación → Authentication → Comenzar*, elige **Correo electrónico/contraseña** y actívalo.
   - En la pestaña **Usuarios**, toca *Agregar usuario* para ti y para cada ayudante, con los **mismos correos** que pusiste en las reglas.
5. **Conectar la app:** ve a *Configuración del proyecto* (la tuerca) → *Tus apps* → ícono **Web `</>`*. Registra la app (no marques Hosting).
   - Copia los valores de `firebaseConfig` y pégalos en `shared/config.js`, en el bloque `FIREBASE`.

## 2. GitHub Pages (publicar las apps) · unos 10 minutos

1. Crea una cuenta en <https://github.com> si no tienes.
2. Toca **New repository**. Nombre: `boleteria-navidad`. Tipo: **Public**. Toca *Create repository*.
3. En el repositorio, toca **uploading an existing file** y **arrastra todo el contenido de esta carpeta** (las carpetas `assets`, `lib`, `shared`, `ventas`, `puerta` y los archivos sueltos). Toca *Commit changes*.
4. Ve a *Settings → Pages*. En **Source** elige *Deploy from a branch*, rama `main`, carpeta `/ (root)`, y toca *Save*.
5. En uno o dos minutos queda en línea:
   - `https://TU-USUARIO.github.io/boleteria-navidad/ventas/`
   - `https://TU-USUARIO.github.io/boleteria-navidad/puerta/`
6. **Autoriza el dominio en Firebase:** ve a *Authentication → Configuración → Dominios autorizados → Agregar dominio* y escribe `TU-USUARIO.github.io`.

> La configuración de Firebase queda visible en GitHub, y eso es normal: lo que protege los datos son las **reglas** del paso 1.3. Solo los correos de esa lista pueden ver o modificar las boletas.

## 3. Instalar en el iPhone

1. Abre en **Safari** el enlace de `/puerta/`.
2. Toca **Compartir → Agregar a pantalla de inicio**. Queda el ícono **Puerta**.
3. Haz lo mismo con `/ventas/` si vas a vender desde el celular.
4. La primera vez, permite el uso de la cámara.

---

## Cómo se usa

**Vender**
1. Toca una silla libre. Queda apartada 3 minutos para que nadie más la venda mientras escribes.
2. Escribe el nombre y el celular, escoge el medio de pago y toca **Guardar y enviar por WhatsApp**.
3. La boleta queda copiada y se abre el chat con el mensaje. En WhatsApp: **mantén presionado → Pegar → Enviar**.
4. Si la persona compra varias sillas, toca *Vender otra silla a…* y los datos quedan llenos.
5. Para reenviar o consultar una boleta, ve a **Compradores** (o toca la silla vendida) y elige **Copiar boleta y abrir WhatsApp**.

**Puerta**
1. Abre la app, toca **Iniciar cámara** y apunta al QR.
2. Según el resultado:
   - 🟢 **Válida y pagada:** toca **Registrar ingreso** y muéstrale la ruta en el mapa.
   - 🟠 **Falta pago:** cobra y toca **Cobrado · Registrar ingreso**.
   - 🔴 **Ya ingresó:** muestra la hora del primer ingreso.
   - 🔴 **No válida:** el QR no está registrado.
3. Si no lees el QR, toca **Buscar** y escribe el código, la silla o el nombre.

## Pagos de la página pública

En `shared/config.js`, bloque `PAGO`, están el número de WhatsApp, el número de Nequi y el texto de la cuenta Bancolombia.

Para que aparezca el **QR de Bancolombia**, guarda la imagen como `assets/qr-bancolombia.png` y súbela a GitHub. Mientras no la subas, la página dice que se publicará pronto.

Si alguien elige transferencia o Nequi, su boleta queda como **falta pago** hasta que tú, en Ventas, toques la silla y elijas **Marcar como pagado**. Si elige efectivo, en la puerta sale en naranja con el valor a cobrar.

## Cortesías VIP

Todo lo VIP se hace en **Ventas**, que es privada y pide inicio de sesión. La página pública no muestra nada de esto: allí esas sillas solo aparecen ocupadas.

**Una por una (con el nombre de cada invitado):** en **Sillas**, activa **★ Modo VIP**. Se resaltan en dorado los 300 mejores puestos libres. Toca uno, escribe el nombre y el celular del invitado y guarda: la boleta sale como cortesía, con sello VIP, y se abre WhatsApp para enviarla. Fuera del modo VIP también puedes marcar la casilla **★ Boleta VIP (cortesía)** en cualquier venta.

**Todas de una vez:** en **Ventas → Compradores** está el recuadro **★ Cortesías VIP**:

1. Toca **Reservar 300 sillas VIP**. Se apartan las 300 mejores sillas libres de la platea: filas 1 a 11 completas y el centro de la fila 12. Quedan como **Cortesía** (pagadas, $0), con un sello dorado **VIP** en la boleta.
2. Cada una queda a nombre de "Invitado VIP 001", "Invitado VIP 002"… Para asignarla, búscala con el filtro **VIP**, tócala y elige **Asignar a un invitado**. Escribe el nombre y el celular, y después toca **Copiar boleta y abrir WhatsApp**.
3. **Descargar PDF de cortesías** genera todas las boletas VIP en un solo archivo, por si quieres imprimirlas.
4. En la puerta, las boletas VIP salen con la etiqueta **★ VIP · CORTESÍA**.

## La sala

El mapa reproduce la distribución real del **Teatro Colegio Bethlemitas**: 1.148 sillas en total.

- **Nivel 1**, 793 sillas: Platea Izquierda, Central y Derecha, filas 1 a 31.
- **Nivel 2**, 355 sillas: Balcón Izquierdo, Central y Derecho, filas A a Q, con el ingreso en el centro.

Cada zona tiene su color, que se ve en las sillas, en el mapa y en la boleta (un círculo y el borde de la ubicación):

| Zona | Color |
|---|---|
| Platea Izquierda | rojo navideño |
| Platea Central | dorado |
| Platea Derecha | verde pino |
| Balcón Izquierdo | rosa vino |
| Balcón Central | azul hielo |
| Balcón Derecho | lila |

Los colores se cambian en `shared/sala.js`, en el bloque `SECS`.

Todos entran al Nivel 1 por la **entrada junto al escenario**, del lado izquierdo. Las puertas de atrás aparecen solo como **salida**.

Cada silla se identifica como `zona-fila-silla`, por ejemplo `PC-12-5` (Platea Central, fila 12, silla 5) o `BD-K-4` (Balcón Derecho, fila K, silla 4).

En `shared/config.js` puedes cambiar:

- `PRECIOS`: `platea` es el Nivel 1 ($40.000) y `balcon` es el Nivel 2 ($30.000).
- `SALA.bloqueadas`: sillas que no se venden, por ejemplo `["PC-1-1", "BC-A-5"]`.
- Los datos de la obra y el mensaje de WhatsApp.

Después de editar, súbelo de nuevo a GitHub y espera un minuto.

## Límites conocidos

- **WhatsApp no deja que una página web adjunte una imagen sola.** Por eso la boleta se copia y tú la pegas. Que todo se envíe sin tocar nada requiere la API de pago de WhatsApp Business.
- **La primera vez,** el iPhone puede preguntar "¿Abrir en WhatsApp?". Tócalo.
- **Si la página no logra copiar la imagen,** usa *Descargar imagen* y adjúntala.
- **Sin internet,** la venta queda guardada en el celular y se sincroniza cuando vuelva la conexión. Apartar una silla sí necesita conexión.
