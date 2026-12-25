import { DimensionKey, LikertValue, Pole, QuestionItem } from '@/src/types/mbti';

export const HERO_IMAGE = '/src/assets/images/hero_personality_world_1798195243872.jpg';

export interface LikertOption {
  value: LikertValue;
  label: string;
  shortLabel: string;
}

export const LIKERT_OPTIONS: LikertOption[] = [
  { value: 2, label: 'เห็นด้วยอย่างยิ่ง', shortLabel: 'เห็นด้วยมาก' },
  { value: 1, label: 'เห็นด้วย', shortLabel: 'เห็นด้วย' },
  { value: 0, label: 'ไม่แน่ใจ / เป็นกลาง', shortLabel: 'เป็นกลาง' },
  { value: -1, label: 'ไม่เห็นด้วย', shortLabel: 'ไม่เห็นด้วย' },
  { value: -2, label: 'ไม่เห็นด้วยอย่างยิ่ง', shortLabel: 'ไม่เห็นด้วยมาก' },
];

export const DIMENSION_META: Record<
  DimensionKey,
  {
    poleA: Pole;
    poleB: Pole;
    titleTh: string;
    labelA: string;
    labelB: string;
    labelEnA: string;
    labelEnB: string;
    description: string;
  }
> = {
  EI: {
    poleA: 'E',
    poleB: 'I',
    titleTh: 'แหล่งพลังงานและการเข้าสังคม',
    labelA: 'เปิดเผย (E)',
    labelB: 'เก็บตัว (I)',
    labelEnA: 'Extraversion',
    labelEnB: 'Introversion',
    description: 'วิธีที่คุณเติมพลังและเชื่อมโยงกับโลกภายนอกหรือโลกภายใน',
  },
  SN: {
    poleA: 'S',
    poleB: 'N',
    titleTh: 'การรับรู้ข้อมูล',
    labelA: 'รับรู้ผ่านประสาทสัมผัส (S)',
    labelB: 'หยั่งรู้/จินตนาการ (N)',
    labelEnA: 'Sensing',
    labelEnB: 'Intuition',
    description: 'การให้ความสำคัญกับข้อเท็จจริงที่จับต้องได้ หรือภาพรวมและความเป็นไปได้',
  },
  TF: {
    poleA: 'T',
    poleB: 'F',
    titleTh: 'การตัดสินใจ',
    labelA: 'เหตุผล (T)',
    labelB: 'ความรู้สึก (F)',
    labelEnA: 'Thinking',
    labelEnB: 'Feeling',
    description: 'การชั่งน้ำหนักด้วยตรรกะและความเป็นกลาง หรือคุณค่าและความเห็นอกเห็นใจ',
  },
  JP: {
    poleA: 'J',
    poleB: 'P',
    titleTh: 'รูปแบบการใช้ชีวิต',
    labelA: 'มีแบบแผน (J)',
    labelB: 'ยืดหยุ่น (P)',
    labelEnA: 'Judging',
    labelEnB: 'Perceiving',
    description: 'การชอบวางแผนและข้อสรุปที่ชัดเจน หรือเปิดรับความเปลี่ยนแปลงและไหลตามสถานการณ์',
  },
};

/**
 * 48 balanced Thai MBTI statements:
 * - Exactly 12 statements per dimension (EI, SN, TF, JP)
 * - Within each dimension: exactly 6 target pole A and 6 target pole B
 * - Interleaved across dimensions to keep the quiz engaging and reduce response bias
 */
export const QUESTIONS: QuestionItem[] = [
  // Round 1 (Q1-Q4)
  {
    id: 1,
    dimension: 'EI',
    targetPole: 'E',
    text: 'คุณรู้สึกมีพลังและสดชื่นขึ้นหลังจากได้พูดคุยหรือใช้เวลาร่วมกับผู้คนจำนวนมาก',
  },
  {
    id: 2,
    dimension: 'SN',
    targetPole: 'S',
    text: 'เวลาเรียนรู้เรื่องใหม่ คุณชอบเริ่มจากข้อเท็จจริงและตัวอย่างที่จับต้องได้มากกว่าทฤษฎีนามธรรม',
  },
  {
    id: 3,
    dimension: 'TF',
    targetPole: 'T',
    text: 'เมื่อต้องตัดสินใจเรื่องสำคัญ คุณมักยึดเหตุผลและข้อมูลที่ตรวจสอบได้เป็นอันดับแรก',
  },
  {
    id: 4,
    dimension: 'JP',
    targetPole: 'J',
    text: 'คุณชอบวางแผนกิจกรรมหรือการเดินทางล่วงหน้าให้ชัดเจนก่อนวันจริงเสมอ',
  },

  // Round 2 (Q5-Q8)
  {
    id: 5,
    dimension: 'EI',
    targetPole: 'I',
    text: 'หลังผ่านวันที่วุ่นวาย การได้อยู่เงียบ ๆ คนเดียวคือวิธีชาร์จพลังที่ดีที่สุดของคุณ',
  },
  {
    id: 6,
    dimension: 'SN',
    targetPole: 'N',
    text: 'คุณมักมองเห็นความเชื่อมโยงหรือความเป็นไปได้ใหม่ ๆ ในอนาคตจากเรื่องธรรมดารอบตัว',
  },
  {
    id: 7,
    dimension: 'TF',
    targetPole: 'F',
    text: 'คุณมักคำนึงถึงความรู้สึกและผลกระทบต่อใจของคนรอบข้างก่อนจะพูดความจริงที่ตรงไปตรงมา',
  },
  {
    id: 8,
    dimension: 'JP',
    targetPole: 'P',
    text: 'คุณรู้สึกสนุกและทำงานได้ดีเมื่อสามารถปรับแผนได้ตามสถานการณ์ที่เกิดขึ้นจริง',
  },

  // Round 3 (Q9-Q12)
  {
    id: 9,
    dimension: 'EI',
    targetPole: 'E',
    text: 'เมื่อมีไอเดียใหม่ ๆ คุณชอบชวนคนอื่นคุยและระดมความคิดออกมาเสียงดังมากกว่าคิดเงียบ ๆ',
  },
  {
    id: 10,
    dimension: 'SN',
    targetPole: 'S',
    text: 'คุณเชื่อในประสบการณ์จริงและสิ่งที่พิสูจน์แล้วมากกว่าลางสังหรณ์หรือการคาดเดา',
  },
  {
    id: 11,
    dimension: 'TF',
    targetPole: 'T',
    text: 'ในวงสนทนาที่ถกเถียงกัน คุณให้ความสำคัญกับความถูกต้องของหลักการมากกว่าการทำให้ทุกคนสบายใจ',
  },
  {
    id: 12,
    dimension: 'JP',
    targetPole: 'J',
    text: 'คุณรู้สึกโล่งใจเมื่อจัดการงานเสร็จสิ้นก่อนกำหนดเวลา มากกว่าปล่อยไว้ใกล้เดดไลน์',
  },

  // Round 4 (Q13-Q16)
  {
    id: 13,
    dimension: 'EI',
    targetPole: 'I',
    text: 'ในงานสังสรรค์ คุณมักเลือกคุยลึก ๆ กับคนที่สนิทไม่กี่คน มากกว่าเดินทักทายคนแปลกหน้า',
  },
  {
    id: 14,
    dimension: 'SN',
    targetPole: 'N',
    text: 'คุณชอบตั้งคำถามว่า "จะเป็นอย่างไรถ้า..." และเพลิดเพลินกับการจินตนาการถึงอนาคต',
  },
  {
    id: 15,
    dimension: 'TF',
    targetPole: 'F',
    text: 'คุณมักตัดสินสถานการณ์จากคุณค่าภายในใจและความเห็นอกเห็นใจมากกว่ากฎเกณฑ์ตายตัว',
  },
  {
    id: 16,
    dimension: 'JP',
    targetPole: 'P',
    text: 'คุณชอบเปิดทางเลือกไว้หลายทางก่อนตัดสินใจ ไม่อยากรีบผูกมัดกับคำตอบเดียวเร็วเกินไป',
  },

  // Round 5 (Q17-Q20)
  {
    id: 17,
    dimension: 'EI',
    targetPole: 'E',
    text: 'คุณมักเป็นฝ่ายเริ่มบทสนทนาก่อนเมื่ออยู่ในกลุ่มคนที่ยังไม่เคยรู้จักกัน',
  },
  {
    id: 18,
    dimension: 'SN',
    targetPole: 'S',
    text: 'คุณสังเกตรายละเอียดเล็ก ๆ น้อย ๆ เช่น การแต่งตัว หรือบรรยากาศรอบข้างได้เร็วกว่าคนอื่น',
  },
  {
    id: 19,
    dimension: 'TF',
    targetPole: 'T',
    text: 'คุณมองว่าการวิจารณ์อย่างตรงไปตรงมาเป็นวิธีที่มีประโยชน์ที่สุดในการช่วยให้งานดีขึ้น',
  },
  {
    id: 20,
    dimension: 'JP',
    targetPole: 'J',
    text: 'คุณชอบจดรายการสิ่งที่ต้องทำ (To-do list) และติ๊กออกทีละข้อเพื่อความเป็นระเบียบ',
  },

  // Round 6 (Q21-Q24)
  {
    id: 21,
    dimension: 'EI',
    targetPole: 'I',
    text: 'คุณมักคิดทบทวนคำตอบให้ตกผลึกในใจก่อนจะพูดหรือแชร์ความเห็นกับผู้อื่น',
  },
  {
    id: 22,
    dimension: 'SN',
    targetPole: 'N',
    text: 'คุณรู้สึกตื่นเต้นกับไอเดียแปลกใหม่ที่ยังไม่เคยมีใครลอง มากกว่าวิธีเดิมที่คุ้นเคย',
  },
  {
    id: 23,
    dimension: 'TF',
    targetPole: 'F',
    text: 'เมื่อเพื่อนมีปัญหา คุณมักเริ่มจากการรับฟังและปลอบใจก่อนจะเสนอวิธีแก้ไข',
  },
  {
    id: 24,
    dimension: 'JP',
    targetPole: 'P',
    text: 'โต๊ะทำงานหรือพื้นที่ส่วนตัวของคุณมักมีของวางกระจายตามแรงบันดาลใจมากกว่าจัดเรียงเป๊ะ ๆ',
  },

  // Round 7 (Q25-Q28)
  {
    id: 25,
    dimension: 'EI',
    targetPole: 'E',
    text: 'หากต้องอยู่คนเดียวเงียบ ๆ ติดต่อกันหลายวัน คุณมักเริ่มรู้สึกเบื่อหรือเหงา',
  },
  {
    id: 26,
    dimension: 'SN',
    targetPole: 'S',
    text: 'คุณชอบคำอธิบายที่เป็นขั้นตอนชัดเจน ตรงประเด็น มากกว่าการเปรียบเปรยหรืออุปมาอุปไมย',
  },
  {
    id: 27,
    dimension: 'TF',
    targetPole: 'T',
    text: 'คุณมักแยกเรื่องส่วนตัวออกจากเรื่องงานได้ดีเมื่อต้องประเมินผลงานของใครสักคน',
  },
  {
    id: 28,
    dimension: 'JP',
    targetPole: 'J',
    text: 'คุณรู้สึกไม่ค่อยสบายใจหากแผนที่ตกลงกันไว้ถูกเปลี่ยนอย่างกะทันหันในนาทีสุดท้าย',
  },

  // Round 8 (Q29-Q32)
  {
    id: 29,
    dimension: 'EI',
    targetPole: 'I',
    text: 'การเป็นจุดสนใจต่อหน้าคนจำนวนมากมักทำให้คุณรู้สึกเหนื่อยหรือประหม่า',
  },
  {
    id: 30,
    dimension: 'SN',
    targetPole: 'N',
    text: 'คุณมักมองภาพรวมของเรื่องราวทั้งหมดก่อนจะลงไปสนใจรายละเอียดปลีกย่อย',
  },
  {
    id: 31,
    dimension: 'TF',
    targetPole: 'F',
    text: 'บรรยากาศที่อบอุ่นและกลมเกลียวในทีมสำคัญกับคุณพอ ๆ กับประสิทธิภาพของงาน',
  },
  {
    id: 32,
    dimension: 'JP',
    targetPole: 'P',
    text: 'คุณมักเริ่มลงมือทำงานได้อย่างมีไฟที่สุดเมื่อใกล้ถึงกำหนดส่ง',
  },

  // Round 9 (Q33-Q36)
  {
    id: 33,
    dimension: 'EI',
    targetPole: 'E',
    text: 'คุณชอบทำงานในสภาพแวดล้อมที่คึกคัก มีคนแลกเปลี่ยนความคิดเห็นกันอยู่เสมอ',
  },
  {
    id: 34,
    dimension: 'SN',
    targetPole: 'S',
    text: 'คุณให้ความสำคัญกับการใช้ชีวิตอยู่กับปัจจุบันมากกว่าการฝันถึงสิ่งที่ยังมาไม่ถึง',
  },
  {
    id: 35,
    dimension: 'TF',
    targetPole: 'T',
    text: 'คนรอบข้างมักชมว่าคุณเป็นคนนิ่ง วิเคราะห์เก่ง และแก้ปัญหาได้แบบไม่อิงอารมณ์',
  },
  {
    id: 36,
    dimension: 'JP',
    targetPole: 'J',
    text: 'เมื่อมีภาระงานค้างคา คุณมักนอนไม่ค่อยหลับหรือคิดวนจนกว่าจะได้ข้อสรุปที่ชัดเจน',
  },

  // Round 10 (Q37-Q40)
  {
    id: 37,
    dimension: 'EI',
    targetPole: 'I',
    text: 'คุณชอบสื่อสารผ่านการพิมพ์ข้อความหรือเขียนมากกว่าการโทรคุยแบบไม่ทันตั้งตัว',
  },
  {
    id: 38,
    dimension: 'SN',
    targetPole: 'N',
    text: 'คุณชอบอ่านหนังสือ ดูหนัง หรือฟังเรื่องราวที่มีความหมายแฝงให้ต้องตีความ',
  },
  {
    id: 39,
    dimension: 'TF',
    targetPole: 'F',
    text: 'คุณรู้สึกสะเทือนใจหรืออินได้ง่ายกับเรื่องราวความรู้สึกของผู้อื่น แม้จะไม่ได้เกิดขึ้นกับตัวเอง',
  },
  {
    id: 40,
    dimension: 'JP',
    targetPole: 'P',
    text: 'คุณมักเริ่มต้นทำหลายอย่างที่สนใจไปพร้อม ๆ กัน โดยไม่จำเป็นต้องทำทีละอย่างให้จบก่อน',
  },

  // Round 11 (Q41-Q44)
  {
    id: 41,
    dimension: 'EI',
    targetPole: 'E',
    text: 'เวลาไปท่องเที่ยว คุณชอบเจอผู้คนใหม่ ๆ และร่วมกิจกรรมกลุ่มมากกว่าเดินเที่ยวลำพัง',
  },
  {
    id: 42,
    dimension: 'SN',
    targetPole: 'S',
    text: 'คุณถนัดการทำงานที่เห็นผลลัพธ์จริงในทันทีและมีมาตรฐานการวัดผลชัดเจน',
  },
  {
    id: 43,
    dimension: 'TF',
    targetPole: 'T',
    text: 'เมื่อเลือกซื้อของชิ้นใหญ่ คุณเปรียบเทียบสเปกและราคาอย่างละเอียดมากกว่าซื้อเพราะความชอบล้วน ๆ',
  },
  {
    id: 44,
    dimension: 'JP',
    targetPole: 'J',
    text: 'คุณมักไปถึงที่นัดหมายตรงเวลาหรือก่อนเวลา และชอบให้คนอื่นรักษาเวลาเช่นกัน',
  },

  // Round 12 (Q45-Q48)
  {
    id: 45,
    dimension: 'EI',
    targetPole: 'I',
    text: 'แม้คุณจะคุยกับคนอื่นได้ดี แต่ลึก ๆ แล้วคุณยังต้องการพื้นที่ส่วนตัวทุกวันเพื่อไม่ให้หมดไฟ',
  },
  {
    id: 46,
    dimension: 'SN',
    targetPole: 'N',
    text: 'คุณมักสังเกตรูปแบบ (Pattern) หรือแนวโน้มที่ซ่อนอยู่เบื้องหลังเหตุการณ์ต่าง ๆ ได้ดี',
  },
  {
    id: 47,
    dimension: 'TF',
    targetPole: 'F',
    text: 'การรักษาความสัมพันธ์ที่ดีในระยะยาวมักทำให้คุณยอมอ่อนข้อให้แม้จะไม่เห็นด้วยทั้งหมด',
  },
  {
    id: 48,
    dimension: 'JP',
    targetPole: 'P',
    text: 'วันหยุดในฝันของคุณคือวันที่ไม่มีตารางเวลากำหนด อยากทำอะไรก็ค่อยตัดสินใจตอนนั้น',
  },
];

export const TOTAL_QUESTIONS = QUESTIONS.length;
