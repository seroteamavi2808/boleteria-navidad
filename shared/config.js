// ============================================================
//  CONFIGURACIÓN — este es el único archivo que debes editar
// ============================================================

// 1) Pega aquí la configuración de tu proyecto de Firebase
//    (Firebase → Configuración del proyecto → Tus apps → Web).
//    Mientras diga "PEGAR_AQUI", las apps funcionan en MODO DEMO:
//    los datos se guardan solo en ese navegador, para probar.
export const FIREBASE = {
  apiKey: "AIzaSyC-9PJP05oxkHtB-kwAg0DyW_c1FD2g7qU",
  authDomain: "boleteria-navidad.firebaseapp.com",
  projectId: "boleteria-navidad",
  storageBucket: "boleteria-navidad.firebasestorage.app",
  messagingSenderId: "220432904607",
  appId: "1:220432904607:web:39412b8858e78e01ec4daa"
};

// 2) Datos de la obra
export const EVENTO = {
  titulo: "Una Hermosa Navidad",
  fecha: "Martes 15 de diciembre",
  hora: "7:00 p.m.",
  lugar: "Teatro Colegio Bethlemitas",
  direccion: "Diagonal 75D #33B-58, Laureles, Medellín",
  indicativo: "57", // Colombia
  inicio: "2026-12-15T19:00:00-05:00"  // para el cronómetro
};

// 3) Precios por nivel: Platea = Nivel 1, Balcón = Nivel 2.
//    La distribución real del teatro está en shared/sala.js.
export const PRECIOS = {
  platea: 40000,
  balcon: 30000
};
export const SALA = {
  bloqueadas: [],      // sillas que no se venden, ej: ["PC-1-1", "BC-A-5"]  (zona-fila-silla)
  maxPorCompra: 10     // máximo de boletas en una sola inscripción pública
};

// 4) Pagos que ve el público en la página de inscripción
export const PAGO = {
  whatsapp: "573052591027",            // WhatsApp para recibir COMPROBANTES de pago (con 57)
  whatsappTexto: "+57 305 259 1027",
  atencion: "573052591027",            // WhatsApp de ATENCIÓN AL CLIENTE (dudas, información)
  atencionTexto: "+57 305 259 1027",
  nequi: "320 660 6756",               // celular Nequi
  bancolombiaTexto: "Ahorros Bancolombia 91231411475",
  bancolombiaCuenta: "91231411475",
  bancolombiaQR: "../assets/qr-bancolombia.png"   // sube la imagen del QR con este nombre
};

// 5) Mensaje de WhatsApp (los *asteriscos* ponen negrilla en WhatsApp)
export const mensaje = (nombre) =>
`Hola ${nombre}, aquí está tu boleta para la Obra "${EVENTO.titulo}"

*Fecha:* ${EVENTO.fecha}
*Hora:* ${EVENTO.hora}
*Lugar:* ${EVENTO.lugar}
${EVENTO.direccion}

Presenta el QR en la entrada. ¡Te esperamos!`;
