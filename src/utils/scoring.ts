import { DIMENSION_META, QUESTIONS } from '@/src/data/questions';
import {
  DimensionKey,
  DimensionScore,
  LikertValue,
  MBTICode,
  Pole,
  TestResultRecord,
  UncertaintyLevel,
} from '@/src/types/mbti';

const DIMENSION_ORDER: DimensionKey[] = ['EI', 'SN', 'TF', 'JP'];
const BORDERLINE_MARGIN_PCT = 14; // e.g., 57% vs 43% or closer is marked as uncertain / close

export function getUnansweredQuestionIds(answers: Record<number, LikertValue>): number[] {
  const unanswered: number[] = [];
  for (const q of QUESTIONS) {
    const v = answers[q.id];
    if (typeof v !== 'number' || v < -2 || v > 2 || !Number.isInteger(v)) {
      unanswered.push(q.id);
    }
  }
  return unanswered;
}

export function isQuizComplete(answers: Record<number, LikertValue>): boolean {
  return getUnansweredQuestionIds(answers).length === 0;
}

function generateId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `res_${Date.now()}_${rand}`;
}

export function calculateMBTIResult(
  answers: Record<number, LikertValue>,
  nickname: string,
): TestResultRecord {
  const missing = getUnansweredQuestionIds(answers);
  if (missing.length > 0) {
    throw new Error(`กรุณาตอบคำถามให้ครบทุกข้อ (เหลืออีก ${missing.length} ข้อ)`);
  }

  const rawScores: Record<DimensionKey, { A: number; B: number; count: number }> = {
    EI: { A: 0, B: 0, count: 0 },
    SN: { A: 0, B: 0, count: 0 },
    TF: { A: 0, B: 0, count: 0 },
    JP: { A: 0, B: 0, count: 0 },
  };

  for (const question of QUESTIONS) {
    const meta = DIMENSION_META[question.dimension];
    const value = answers[question.id]; // -2 .. +2
    const pointsTowardTarget = value + 2; // 0 .. 4
    const pointsTowardOpposite = 2 - value; // 4 .. 0

    if (question.targetPole === meta.poleA) {
      rawScores[question.dimension].A += pointsTowardTarget;
      rawScores[question.dimension].B += pointsTowardOpposite;
    } else {
      rawScores[question.dimension].B += pointsTowardTarget;
      rawScores[question.dimension].A += pointsTowardOpposite;
    }
    rawScores[question.dimension].count += 1;
  }

  const dimensions = {} as Record<DimensionKey, DimensionScore>;
  const uncertaintyDimensions: DimensionKey[] = [];
  const letterOptionsPerDim: Pole[][] = [];
  let rawPattern = '';
  let hasTie = false;

  for (const key of DIMENSION_ORDER) {
    const meta = DIMENSION_META[key];
    const { A, B, count } = rawScores[key];
    const maxScore = count * 4;
    const pctA = Math.round((A / maxScore) * 100);
    const pctB = 100 - pctA;
    const marginPct = Math.abs(pctA - pctB);
    const isTie = A === B;
    const isBorderline = !isTie && marginPct <= BORDERLINE_MARGIN_PCT;

    let dominant: Pole | null = null;
    if (A > B) {
      dominant = meta.poleA;
      rawPattern += meta.poleA;
      letterOptionsPerDim.push([meta.poleA]);
    } else if (B > A) {
      dominant = meta.poleB;
      rawPattern += meta.poleB;
      letterOptionsPerDim.push([meta.poleB]);
    } else {
      // Exact tie: never pick randomly!
      dominant = null;
      hasTie = true;
      rawPattern += '?';
      letterOptionsPerDim.push([meta.poleA, meta.poleB]);
    }

    if (isTie || isBorderline) {
      uncertaintyDimensions.push(key);
    }

    dimensions[key] = {
      dimension: key,
      poleA: meta.poleA,
      poleB: meta.poleB,
      labelA: meta.labelA,
      labelB: meta.labelB,
      scoreA: A,
      scoreB: B,
      maxScore,
      pctA,
      pctB,
      dominant,
      marginPct,
      isTie,
      isBorderline,
    };
  }

  // Generate all equally-high candidate MBTI codes deterministically
  let candidateCodes: string[] = [''];
  for (const letters of letterOptionsPerDim) {
    const next: string[] = [];
    for (const prefix of candidateCodes) {
      for (const letter of letters) {
        next.push(prefix + letter);
      }
    }
    candidateCodes = next;
  }

  const uncertaintyLevel: UncertaintyLevel = hasTie
    ? 'high'
    : uncertaintyDimensions.length >= 2
      ? 'high'
      : uncertaintyDimensions.length === 1
        ? 'moderate'
        : 'clear';

  return {
    id: generateId(),
    createdAt: new Date().toISOString(),
    nickname: nickname.trim(),
    // Primary reference code for lookup when user views details (tie candidates are always highlighted explicitly)
    code: candidateCodes[0] as MBTICode,
    rawPattern,
    candidateCodes: candidateCodes as MBTICode[],
    hasTie,
    uncertaintyLevel,
    uncertaintyDimensions,
    dimensions,
    totalQuestions: QUESTIONS.length,
  };
}

export function getUncertaintySummary(result: TestResultRecord): {
  title: string;
  description: string;
} {
  if (result.hasTie) {
    const dimNames = result.uncertaintyDimensions
      .filter((k) => result.dimensions[k].isTie)
      .map((k) => `${DIMENSION_META[k].poleA}/${DIMENSION_META[k].poleB}`)
      .join(', ');
    return {
      title: 'ความไม่แน่นอนสูง — พบคะแนนเท่ากัน',
      description: `มิติ ${dimNames} มีคะแนนเท่ากันพอดี (50% / 50%) ระบบจึงไม่สุ่มเลือกตัวอักษรแทนคุณ คุณสามารถสลับดูและเปรียบเทียบบุคลิกภาพที่เป็นไปได้ทั้ง ${result.candidateCodes.length} รูปแบบด้านล่างได้เลย`,
    };
  }

  if (result.uncertaintyLevel === 'high') {
    const dimNames = result.uncertaintyDimensions
      .map((k) => `${DIMENSION_META[k].poleA}/${DIMENSION_META[k].poleB}`)
      .join(', ');
    return {
      title: 'ความไม่แน่นอนสูง — หลายมิติคะแนนใกล้เคียงกัน',
      description: `ผลในมิติ ${dimNames} มีความต่างน้อยมาก แสดงว่าคุณมีความยืดหยุ่นและใช้ลักษณะจากทั้งสองขั้วได้ตามสถานการณ์ ควรอ่านคำอธิบายประกอบกับความเข้าใจตัวเองเพิ่มเติม`,
    };
  }

  if (result.uncertaintyLevel === 'moderate') {
    const dimNames = result.uncertaintyDimensions
      .map((k) => `${DIMENSION_META[k].poleA}/${DIMENSION_META[k].poleB}`)
      .join(', ');
    return {
      title: 'ความไม่แน่นอนปานกลาง — บางมิติคะแนนใกล้เคียง',
      description: `มิติ ${dimNames} มีคะแนนห่างกันไม่มากนัก ถือว่าคุณสามารถปรับใช้ทั้งสองด้านได้พอสมควร ลองดูประเภทที่ใกล้เคียงเพื่อเปรียบเทียบด้วยก็ได้`,
    };
  }

  return {
    title: 'แนวโน้มชัดเจน',
    description: 'คะแนนในทุกมิติมีความต่างที่เห็นได้ชัด สะท้อนรูปแบบบุคลิกภาพที่ค่อนข้างเด่นชัดตามคำตอบของคุณ',
  };
}

export function formatThaiDateTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoString;
  }
}
