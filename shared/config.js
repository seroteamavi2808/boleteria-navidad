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
  indicativo: "57" // Colombia
};

// 3) Sala: la distribución real del Teatro Colegio Bethlemitas ya está en shared/sala.js.
//    Aquí solo eliges precios y sillas que no se venden.
//    "balcon" = Nivel 2, filas A a H (amarillas en el plano). "general" = todas las demás.
export const PRECIOS = {
  general: 40000,
  balcon: 40000
};
export const SALA = {
  bloqueadas: []   // ej: ["PC-1-1", "BC-A-5"]  (zona-fila-silla)
};

// 4) Mensaje de WhatsApp (los *asteriscos* ponen negrilla en WhatsApp)
export const mensaje = (nombre) =>
`Hola ${nombre}, aquí está tu boleta para la Obra "${EVENTO.titulo}"

*Fecha:* ${EVENTO.fecha}
*Hora:* ${EVENTO.hora}
*Lugar:* ${EVENTO.lugar}
${EVENTO.direccion}

Presenta el QR en la entrada. ¡Te esperamos!`;
