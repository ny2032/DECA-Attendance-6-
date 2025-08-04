import { Html5QrcodeScanner } from "https://cdn.skypack.dev/html5-qrcode";

const scanResult = document.getElementById("scanResult");
const logList = document.getElementById("logList");
const eventNameInput = document.getElementById("eventName");

const scannedIds = new Set();
let cooldown = false;

function onScanSuccess(decodedText) {
  if (cooldown) return;
  try {
    const data = JSON.parse(decodedText);
    if (scannedIds.has(data.studentId)) return;

    scannedIds.add(data.studentId);
    cooldown = true;

    const timestamp = new Date().toISOString();
    const eventName = eventNameInput.value || "Unknown Event";

    // Display temporary confirmation
    scanResult.textContent = `Scanned: ${data.name}`;
    setTimeout(() => {
      scanResult.textContent = "";
      cooldown = false;
    }, 2000);

    // Update UI log
    const entry = document.createElement("li");
    entry.textContent = `${data.name} (${data.studentId})`;
    logList.prepend(entry);

    // Send to Google Apps Script
    fetch("https://script.google.com/macros/s/AKfycbzO28u1XMNzNRJkYBd9ZVnOrgRU8R8_jEkfAsqbg-dtgaq_7E5Xydpx_0WgjPNjqtjI/exec", {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: eventName,
        name: data.name,
        studentId: data.studentId,
        email: data.email,
        timestamp: timestamp,
      })
    });
  } catch (e) {
    console.error("Invalid QR code format", e);
  }
}

const scanner = new Html5QrcodeScanner("reader", {
  fps: 10,
  qrbox: 250
});
scanner.render(onScanSuccess);
