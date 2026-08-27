const fetch = require("node-fetch");

async function enviarNotificacion(mensaje) {
  try {
    const response = await fetch("https://api.onesignal.com/notifications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Authorization": `Basic ${process.env.ONESIGNAL_API_KEY}` // 👈 ahora viene del env
      },
      body: JSON.stringify({
        app_id: process.env.ONESIGNAL_APP_ID, // 👈 también del env
        included_segments: ["All"],
        headings: { en: "Alerta de Inventario" },
        contents: { en: mensaje }
      })
    });

    const data = await response.json();
    console.log("Respuesta OneSignal:", data);
  } catch (error) {
    console.error("Error enviando notificación:", error);
  }
}

module.exports = { enviarNotificacion };
