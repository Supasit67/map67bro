import * as THREE from 'three';

function applyTextureDefaults(
  tex: THREE.CanvasTexture,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/** Subtle stylized meadow grass texture so the ground feels warm and painterly */
export function createGrassTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#a8c66c';
  ctx.fillRect(0, 0, size, size);

  // Soft mottled patches (matching reference map's warm lime-sage meadow tone)
  const palette = ['#b2cf76', '#9cbd5e', '#a1c166', '#bad67d', '#94b657'];
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
    ctx.globalAlpha = 0.25 + rand() * 0.2;
    const x = rand() * size;
    const y = rand() * size;
    const r = 12 + rand() * 34;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny grass blade strokes
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2;
  for (let i = 0; i < 420; i++) {
    ctx.strokeStyle = rand() > 0.5 ? '#7ea343' : '#c9df90';
    const x = rand() * size;
    const y = rand() * size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 6, y - 6 - rand() * 8);
    ctx.stroke();
  }

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy, 6, 4);
}

/** Brick texture for the entrance gate pillars */
export function createBrickTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#e7d6c5';
  ctx.fillRect(0, 0, 256, 256);

  const brickColors = ['#c8513c', '#b94432', '#d45e46', '#c24a36'];
  const rows = 8;
  const cols = 4;
  const rowH = 256 / rows;
  const colW = 256 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : colW / 2;
    for (let c = -1; c <= cols; c++) {
      ctx.fillStyle = brickColors[(r * 3 + c + 4) % brickColors.length];
      ctx.fillRect(c * colW + offset + 3, r * rowH + 3, colW - 6, rowH - 6);
    }
  }

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy, 1, 2);
}

/** Dark tilled soil furrow texture for vegetable & EM plots */
export function createSoilTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#5c3c24';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = '#4c301b';
    ctx.fillRect(0, y, 256, 12);
    ctx.fillStyle = '#6f4b2f';
    ctx.fillRect(0, y + 12, 256, 12);
  }

  let seed = 99;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 300; i++) {
    ctx.fillStyle = rand() > 0.5 ? '#3e2614' : '#7f5838';
    ctx.globalAlpha = 0.45;
    ctx.fillRect(rand() * 256, rand() * 256, 4, 4);
  }

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy, 1, 1);
}

/** Stylized asphalt road with white dashed center stripe */
export function createRoadTexture(maxAnisotropy: number, repeatY = 6): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#24272c';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle shoulder lines
  ctx.fillStyle = '#383d45';
  ctx.fillRect(0, 0, 14, 256);
  ctx.fillRect(242, 0, 14, 256);

  // Dashed center line
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(118, 22, 20, 92);
  ctx.fillRect(118, 150, 20, 92);

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy, 1, repeatY);
}

/** Crisp Thai signboard texture */
export function createSignTexture(
  options: {
    title: string;
    subtitle?: string;
    bgColor: string;
    borderColor: string;
    textColor: string;
    subtitleColor?: string;
    width?: number;
    height?: number;
    fontSize?: number;
  },
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const width = options.width ?? 1024;
  const height = options.height ?? 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Wood or signboard background
  ctx.fillStyle = options.bgColor;
  ctx.fillRect(0, 0, width, height);

  // Subtle horizontal wood grain streaks
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#000000';
  for (let y = 12; y < height; y += 26) {
    ctx.fillRect(0, y, width, 5);
  }
  ctx.globalAlpha = 1;

  // Decorative inner border
  ctx.strokeStyle = options.borderColor;
  ctx.lineWidth = 12;
  ctx.strokeRect(14, 14, width - 28, height - 28);

  // Title text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = options.textColor;
  const fontSize = options.fontSize ?? (options.subtitle ? 64 : 84);
  ctx.font = `700 ${fontSize}px "Prompt", "Sarabun", sans-serif`;

  if (options.subtitle) {
    ctx.fillText(options.title, width / 2, height * 0.41, width - 80);
    ctx.fillStyle = options.subtitleColor ?? options.textColor;
    ctx.font = `500 ${Math.round(fontSize * 0.56)}px "Sarabun", sans-serif`;
    ctx.fillText(options.subtitle, width / 2, height * 0.72, width - 80);
  } else {
    ctx.fillText(options.title, width / 2, height / 2, width - 64);
  }

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

/** Soft radial contact shadow plane texture */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(30, 48, 22, 0.42)');
  grad.addColorStop(0.55, 'rgba(30, 48, 22, 0.16)');
  grad.addColorStop(1, 'rgba(30, 48, 22, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Shimmering water surface texture for fish ponds and Khlong Sai Kai */
export function createWaterTexture(maxAnisotropy: number, colorA = '#38bdf8', colorB = '#0284c7'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, colorA);
  grad.addColorStop(1, colorB);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 16; i++) {
    const x = (i * 53) % 240;
    const y = (i * 37) % 240;
    ctx.beginPath();
    ctx.arc(x, y, 16 + (i % 4) * 6, 0.15, 1.35);
    ctx.stroke();
  }

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy, 2, 2);
}

/** Solar panel grid texture for mushroom farm curved roof */
export function createSolarPanelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f233f';
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 128);
    ctx.stroke();
  }
  for (let y = 0; y <= 128; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 122);

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy);
}
