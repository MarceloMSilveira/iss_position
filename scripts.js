const MAX_PONTOS = 20;
// ─── Ícone personalizado com emoji de satélite ───────────────────────────
const issIcon = L.divIcon({
  html: '<div style="font-size: 2rem; line-height: 1;">🛰️</div>',
  iconSize:   [32, 32],   // área clicável do ícone
  iconAnchor: [16, 16],   // ponto do ícone que coincide com a coordenada
  className: ''           // remove a borda branca padrão do Leaflet
});

// Variável que guarda o marcador atual (começa nula)
    let marcadorISS = null;
// ─── Rastro ──────────────────────────────────────────────────────────────
// Array que acumula todas as posições já visitadas pela ISS
const historico = [];

// Cria a polyline vazia no mapa (será preenchida a cada chamada)
const rastro = L.polyline([], {
  color:     '#ff0000',   // vermelho
  weight:    2,
  opacity:   0.7,
  dashArray: '6, 8',      // "6px traço, 8px espaço" → efeito tracejado
}).addTo(map);

// ─── Função principal ────────────────────────────────────────────────────
/**
 * Recebe latitude e longitude e posiciona (ou move) o marcador da ISS.
 * Se o marcador ainda não existe, ele é criado.
 * Se já existe, apenas sua posição é atualizada.
 */
function marcarISS(lat, lng) {
  // 1. Acumula a nova posição no histórico
  historico.push([lat, lng]);
  if (historico.length > MAX_PONTOS) {
      historico.shift();               // remove o ponto mais antigo do início
  }
  // 2. Atualiza a linha do rastro com todos os pontos até agora
  rastro.setLatLngs(historico);
  
  // 3. Move (ou cria) o marcador
  if (marcadorISS === null) {
    // Primeira chamada: cria o marcador no mapa
    marcadorISS = L.marker([lat, lng], { icon: issIcon })
      .addTo(map)
      .bindPopup(`
        <b>🛰️ ISS</b><br>
        Lat: ${lat.toFixed(4)}°<br>
        Lng: ${lng.toFixed(4)}°
      `);
  } else {
    // Chamadas seguintes: só move o marcador existente
    marcadorISS.setLatLng([lat, lng]);
    marcadorISS.setPopupContent(`
      <b>🛰️ ISS</b><br>
      Lat: ${lat.toFixed(4)}°<br>
      Lng: ${lng.toFixed(4)}°
    `);
  }
}





async function getIssPosition() {
  const url = "https://api.wheretheiss.at/v1/satellites/25544";
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    const result = await response.json();
    const lat = result.latitude;
    const lon = result.longitude;

    marcarISS(lat,lon)
  } catch (error) {
    console.error(error.message);
  }
}

setInterval(()=>getIssPosition(),60000)
getIssPosition()

// ─── Teste: simula 5 posições para ver o rastro funcionando ─────────────
    // (remova ou substitua quando integrar a API real)
    // marcarISS(-15.78, -47.93);  // Brasília
    // marcarISS( -3.10, -60.02);  // Manaus
    // marcarISS( 10.48, -66.87);  // Caracas
    // marcarISS( 25.77, -80.19);  // Miami
    // marcarISS( 40.71, -74.01);  // Nova York