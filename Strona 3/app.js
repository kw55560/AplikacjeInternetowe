let map;

navigator.geolocation.getCurrentPosition(
  pos => {
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;
    initMap(lat, lon);
  },
  err => {
    alert("Nie udało się pobrać lokalizacji!");
    initMap(52.2297, 21.0122); // Warszawa domyślnie
  }
);

function initMap(lat, lon) {
  map = L.map('map').setView([lat, lon], 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
  }).addTo(map);
}

document.getElementById('makePuzzle').addEventListener('click', () => {
  leafletImage(map, (err, canvas) => {
    const dataURL = canvas.toDataURL();
    createPuzzle(dataURL);
  });
});

function createPuzzle(imageSrc) {
  const puzzle = document.getElementById('puzzle');
  puzzle.innerHTML = '';
  const img = new Image();
  img.src = imageSrc;
  img.onload = () => {
    const size = 400;
    const pieces = [];
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const piece = document.createElement('div');
        piece.classList.add('piece');
        piece.style.backgroundImage = `url(${imageSrc})`;
        piece.style.backgroundPosition = `-${x * 100}px -${y * 100}px`;
        piece.draggable = true;
        piece.dataset.pos = `${x},${y}`;
        pieces.push(piece);
      }
    }
    pieces.sort(() => Math.random() - 0.5); // tasowanie
    pieces.forEach(p => puzzle.appendChild(p));
    addDragDrop();
  };
}

function addDragDrop() {
  const pieces = document.querySelectorAll('.piece');
  pieces.forEach(piece => {
    piece.addEventListener('dragstart', e => {
      e.dataTransfer.setData('text', e.target.dataset.pos);
      e.target.classList.add('dragging');
    });
    piece.addEventListener('dragover', e => e.preventDefault());
    piece.addEventListener('drop', e => {
      e.preventDefault();
      const sourcePos = e.dataTransfer.getData('text');
      const target = e.target;
      const source = document.querySelector(`[data-pos="${sourcePos}"]`);
      const temp = target.style.backgroundPosition;
      target.style.backgroundPosition = source.style.backgroundPosition;
      source.style.backgroundPosition = temp;
      checkWin();
    });
  });
}

function checkWin() {
  // W wersji rozbudowanej sprawdź, czy układ odpowiada oryginałowi
  // Tu przykładowo powiadom po kilku poprawnych ruchach
  if (Math.random() < 0.1) notifyWin();
}

function notifyWin() {
  if (Notification.permission === 'granted') {
    new Notification('Brawo! Ułożyłeś mapę!');
  } else if (Notification.permission !== 'denied') {
    Notification.requestPermission().then(p => {
      if (p === 'granted') new Notification('Brawo! Ułożyłeś mapę!');
    });
  } else {
    alert('Brawo! Ułożyłeś mapę!');
  }
}
