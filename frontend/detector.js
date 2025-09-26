const video = document.getElementById('camera');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let lastBlobs = [];

async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
    video.srcObject = stream;

    // Wait until video is ready
    await new Promise(resolve => video.onloadedmetadata = resolve);
    video.play();
    runDetection();
  } catch (e) {
    alert("Camera access denied: " + e);
  }
}

// Simple brightness-based hotspot detection
function detectHotspots() {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = frame.data;
  const blobs = [];

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i+1], b = data[i+2];
    const lum = 0.2126*r + 0.7152*g + 0.0722*b;
    if (lum > 180) { // threshold
      const index = i/4;
      const x = index % canvas.width;
      const y = Math.floor(index / canvas.width);
      blobs.push({x,y});
    }
  }

  return blobs;
}

function drawBlobs(blobs) {
  ctx.strokeStyle = 'red';
  blobs.forEach(b => {
    ctx.strokeRect(b.x-2, b.y-2, 4,4);
  });
}

function runDetection() {
  const blobs = detectHotspots();
  if (blobs.length > 0) {
    statusEl.innerText = `⚠ Hotspots detected: ${blobs.length}`;
    drawBlobs(blobs);
  } else {
    statusEl.innerText = "✅ No hotspots detected";
  }
  requestAnimationFrame(runDetection);
}

// Snapshot button
document.getElementById('snapshotBtn').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'snapshot.png';
  link.href = canvas.toDataURL();
  link.click();
});

startCamera();
