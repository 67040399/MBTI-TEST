import { MBTI_GROUPS, PERSONALITIES } from '@/src/data/personalities';
import { DIMENSION_META } from '@/src/data/questions';
import { DimensionKey, MBTICode, TestResultRecord } from '@/src/types/mbti';
import { formatThaiDateTime } from './scoring';

const DIMENSION_ORDER: DimensionKey[] = ['EI', 'SN', 'TF', 'JP'];

export function buildResultShareText(result: TestResultRecord, activeCode?: MBTICode): string {
  const code = activeCode ?? result.code;
  const profile = PERSONALITIES[code];
  const group = MBTI_GROUPS[profile.group];
  const displayName = result.nickname ? `ของ${result.nickname} ` : '';

  const lines: string[] = [
    `ผลทดสอบบุคลิกภาพ MBTI ${displayName}(MyPersonality)`,
    `ประเภท: ${result.hasTie ? `${result.rawPattern} (ตัวอย่างที่ใกล้เคียง: ${code})` : code} — ${profile.titleEn} (${profile.titleTh})`,
    `กลุ่ม: ${group.nameEn} · ${group.nameTh}`,
    `"${profile.motto}"`,
    '',
    'คะแนนทั้ง 4 มิติ:',
  ];

  for (const key of DIMENSION_ORDER) {
    const d = result.dimensions[key];
    const meta = DIMENSION_META[key];
    const tieTag = d.isTie ? ' [คะแนนเท่ากัน]' : d.isBorderline ? ' [ใกล้เคียง]' : '';
    lines.push(`- ${meta.poleA} ${d.pctA}% vs ${meta.poleB} ${d.pctB}% (${d.scoreA}/${d.maxScore} vs ${d.scoreB}/${d.maxScore})${tieTag}`);
  }

  lines.push('');
  lines.push(`จุดแข็งเด่น: ${profile.strengths.slice(0, 3).join(', ')}`);
  lines.push(`วันที่ทดสอบ: ${formatThaiDateTime(result.createdAt)}`);
  return lines.join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function buildShareUrl(code: MBTICode): string {
  try {
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}#/types/${code}`;
  } catch {
    return `#/types/${code}`;
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapThaiText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const lines: string[] = [];
  const words = text.split(/(\s+)/);
  let current = '';

  const pushChunk = (chunk: string) => {
    if (lines.length >= maxLines) return;
    if (ctx.measureText(current + chunk).width <= maxWidth) {
      current += chunk;
      return;
    }
    if (current.trim().length > 0) {
      lines.push(current.trim());
      current = '';
    }
    if (lines.length >= maxLines) return;

    // Split long Thai strings character-by-character if needed
    for (const ch of Array.from(chunk)) {
      if (ctx.measureText(current + ch).width > maxWidth && current.length > 0) {
        lines.push(current.trim());
        current = ch;
        if (lines.length >= maxLines) return;
      } else {
        current += ch;
      }
    }
  };

  for (const w of words) {
    pushChunk(w);
    if (lines.length >= maxLines) break;
  }

  if (current.trim().length > 0 && lines.length < maxLines) {
    lines.push(current.trim());
  }

  return lines;
}

/**
 * Generates a high-resolution 1080×1350 PNG result card directly on the client via HTML5 Canvas
 * and triggers browser download. Works 100% offline with no backend or external API.
 */
export async function downloadResultAsPng(
  result: TestResultRecord,
  activeCode?: MBTICode,
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const code = activeCode ?? result.code;
  const profile = PERSONALITIES[code];
  const group = MBTI_GROUPS[profile.group];

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('ไม่สามารถสร้างรูปภาพได้');

  // Soft lavender-white editorial background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#F7F3FC');
  bgGrad.addColorStop(0.55, '#FAF8FC');
  bgGrad.addColorStop(1, '#FCEEF4');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle geometric decorative arches (matches editorial illustration motif)
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = group.softBg;
  ctx.beginPath();
  ctx.arc(920, 160, 260, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FCE3EF';
  ctx.beginPath();
  ctx.arc(130, 1220, 220, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Main outer white card
  ctx.save();
  ctx.shadowColor = 'rgba(70, 52, 110, 0.08)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 16;
  drawRoundedRect(ctx, 64, 64, width - 128, height - 128, 36);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#E6DDF2';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 64, 64, width - 128, height - 128, 36);
  ctx.stroke();

  // Top brand & date
  ctx.fillStyle = '#6D4AFF';
  ctx.font = '700 28px "Prompt", "IBM Plex Sans Thai", sans-serif';
  ctx.fillText('MyPersonality', 120, 146);

  ctx.fillStyle = '#6A5D82';
  ctx.font = '500 22px "IBM Plex Sans Thai", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(formatThaiDateTime(result.createdAt), width - 120, 144);
  ctx.textAlign = 'left';

  // Hairline divider
  ctx.strokeStyle = '#EFEAF6';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(120, 178);
  ctx.lineTo(width - 120, 178);
  ctx.stroke();

  // Nickname & group line
  const introLine = result.nickname
    ? `ผลวิเคราะห์บุคลิกภาพของ ${result.nickname} · ${group.nameEn} (${group.nameTh})`
    : `ผลวิเคราะห์บุคลิกภาพ · ${group.nameEn} (${group.nameTh})`;
  ctx.fillStyle = group.textHex;
  ctx.font = '600 24px "IBM Plex Sans Thai", sans-serif';
  ctx.fillText(introLine, 120, 240);

  // Big MBTI Code
  ctx.fillStyle = '#231A35';
  ctx.font = '700 132px "Prompt", sans-serif';
  ctx.fillText(code, 114, 378);

  if (result.hasTie) {
    ctx.fillStyle = '#B84476';
    ctx.font = '600 22px "IBM Plex Sans Thai", sans-serif';
    ctx.fillText(`ผลดิบพบคะแนนเท่ากัน (${result.rawPattern}) — แสดงตัวอย่างประเภท ${code}`, 120, 418);
  }

  // Title En + Th
  const titleY = result.hasTie ? 470 : 444;
  ctx.fillStyle = group.accentHex;
  ctx.font = '600 40px "Prompt", sans-serif';
  ctx.fillText(profile.titleEn, 120, titleY);

  ctx.fillStyle = '#463A5E';
  ctx.font = '600 30px "IBM Plex Sans Thai", sans-serif';
  ctx.fillText(profile.titleTh, 120, titleY + 46);

  // Summary paragraph
  ctx.fillStyle = '#56496E';
  ctx.font = '400 24px "IBM Plex Sans Thai", sans-serif';
  const summaryLines = wrapThaiText(ctx, `"${profile.motto}" — ${profile.shortSummary}`, width - 240, 3);
  let y = titleY + 104;
  for (const line of summaryLines) {
    ctx.fillText(line, 120, y);
    y += 38;
  }

  // Dimension bars container
  const barCardY = 670;
  drawRoundedRect(ctx, 112, barCardY, width - 224, 344, 24);
  ctx.fillStyle = '#F8F5FC';
  ctx.fill();
  ctx.strokeStyle = '#E8E0F2';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#231A35';
  ctx.font = '600 24px "Prompt", "IBM Plex Sans Thai", sans-serif';
  ctx.fillText('คะแนนทั้ง 4 มิติ', 148, barCardY + 48);

  let rowY = barCardY + 96;
  for (const key of DIMENSION_ORDER) {
    const d = result.dimensions[key];
    const meta = DIMENSION_META[key];
    const leftActive = d.dominant === d.poleA;
    const rightActive = d.dominant === d.poleB;

    ctx.font = `${leftActive ? '700' : '500'} 21px "IBM Plex Sans Thai", sans-serif`;
    ctx.fillStyle = leftActive ? '#231A35' : '#7D7094';
    ctx.textAlign = 'left';
    ctx.fillText(`${meta.poleA} · ${meta.labelA.replace(/\s*\(.+\)/, '')} ${d.pctA}%`, 148, rowY);

    ctx.font = `${rightActive ? '700' : '500'} 21px "IBM Plex Sans Thai", sans-serif`;
    ctx.fillStyle = rightActive ? '#231A35' : '#7D7094';
    ctx.textAlign = 'right';
    ctx.fillText(`${d.pctB}% ${meta.labelB.replace(/\s*\(.+\)/, '')} · ${meta.poleB}`, width - 148, rowY);
    ctx.textAlign = 'left';

    // Track
    const trackX = 148;
    const trackW = width - 296;
    const trackY = rowY + 14;
    const trackH = 14;

    drawRoundedRect(ctx, trackX, trackY, trackW, trackH, 7);
    ctx.fillStyle = '#E7DFF2';
    ctx.fill();

    // Fill from left or right depending on dominant
    if (d.isTie) {
      drawRoundedRect(ctx, trackX, trackY, trackW / 2 - 2, trackH, 7);
      ctx.fillStyle = '#8F82A6';
      ctx.fill();
      drawRoundedRect(ctx, trackX + trackW / 2 + 2, trackY, trackW / 2 - 2, trackH, 7);
      ctx.fillStyle = '#D45588';
      ctx.fill();
    } else if (d.dominant === d.poleA) {
      const fillW = Math.max(24, (trackW * d.pctA) / 100);
      drawRoundedRect(ctx, trackX, trackY, fillW, trackH, 7);
      ctx.fillStyle = group.accentHex;
      ctx.fill();
    } else {
      const fillW = Math.max(24, (trackW * d.pctB) / 100);
      drawRoundedRect(ctx, trackX + trackW - fillW, trackY, fillW, trackH, 7);
      ctx.fillStyle = group.accentHex;
      ctx.fill();
    }

    rowY += 62;
  }

  // Strengths section
  const strengthsY = 1072;
  ctx.fillStyle = '#231A35';
  ctx.font = '600 24px "Prompt", "IBM Plex Sans Thai", sans-serif';
  ctx.fillText('จุดแข็งที่โดดเด่น', 120, strengthsY);

  ctx.fillStyle = '#463A5E';
  ctx.font = '400 22px "IBM Plex Sans Thai", sans-serif';
  let sy = strengthsY + 42;
  for (const s of profile.strengths.slice(0, 3)) {
    const wrapped = wrapThaiText(ctx, `•  ${s}`, width - 240, 1);
    ctx.fillText(wrapped[0], 120, sy);
    sy += 34;
  }

  // Footer note
  ctx.strokeStyle = '#EFEAF6';
  ctx.beginPath();
  ctx.moveTo(120, 1218);
  ctx.lineTo(width - 120, 1218);
  ctx.stroke();

  ctx.fillStyle = '#8F82A6';
  ctx.font = '500 19px "IBM Plex Sans Thai", sans-serif';
  ctx.fillText('สร้างจาก MyPersonality · แบบทดสอบบุคลิกภาพ MBTI ภาษาไทย', 120, 1254);

  ctx.textAlign = 'right';
  ctx.fillText('16 ประเภทบุคลิกภาพ · 48 คำถาม', width - 120, 1254);

  // Trigger download
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `MyPersonality-${code}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
