// 홈 화면 콘텐츠·상수 — 올리브 나무, 루틴 예시, 기분 척도, 감정 태그·사전, 인사말.
// (app/(tabs)/index.tsx 에서 옮김)
import type { RoutinePreset, SliderKey } from '../../types/app';
import { C } from './homeStyles';

// ── Olive Tree Tamagotchi System ──────────────────────────────────────────────
export const TREE_IMAGES = [
  require('../../../assets/images/tree_0.png'),
  require('../../../assets/images/tree_1.png'),
  require('../../../assets/images/tree_2.png'),
  require('../../../assets/images/tree_3.png'),
  require('../../../assets/images/tree_4.png'),
  require('../../../assets/images/tree_5.png'),
  require('../../../assets/images/tree_6.png'),
  require('../../../assets/images/tree_7.png'),
];

export const TREE_MESSAGES: Record<number, string> = {
  0: '마음의 씨앗이 심어졌어요 🌱',
  1: '새싹이 조금씩 자라나고 있어요 🌿',
  2: '어린 올리브 묘목이에요 🌳',
  3: '뿌리를 내리며 단단해지고 있어요 🌲',
  4: '무럭무럭 자라나는 올리브 나무예요 🌴',
  5: '열매를 맺기 직전이에요! 조금만 더 🌟',
  6: '나무를 눌러 올리브를 수확해주세요 🫒',
  7: '나무가 보살핌을 기다리고 있어요 💧\n기록을 남기면 회복됩니다',
};


// 레벨 계산은 src/types/app.ts 의 computeTreeLevel 하나만 쓴다.

export const ROUTINE_PRESETS: RoutinePreset[] = [
  { emoji: '🌅', label: '물 한 잔 마시기',    targetCount: 1 },
  { emoji: '🌅', label: '5분 스트레칭',       targetCount: 1 },
  { emoji: '🌅', label: '햇빛 쬐기',         targetCount: 1 },
  { emoji: '💊', label: '약 챙겨 먹기',       targetCount: 1 },
  { emoji: '💊', label: '비타민 복용',        targetCount: 1 },
  { emoji: '🧘', label: '복식호흡',          targetCount: 1 },
  { emoji: '🧘', label: '감사한 일 떠올리기', targetCount: 1 },
  { emoji: '🚶', label: '산책 10분',          targetCount: 1 },
  { emoji: '🚶', label: '계단 이용하기',      targetCount: 1 },
  { emoji: '📝', label: '오늘 기분 기록하기', targetCount: 1 },
  { emoji: '📝', label: '일기 쓰기',         targetCount: 1 },
];

// ── Time greeting ─────────────────────────────────────────────────────────────
export interface GreetingInfo { text: string; emoji: string; calmBg: string; }

export const getGreeting = (): GreetingInfo => {
  const h = new Date().getHours();
  if (h >= 5  && h < 12) return { text: '좋은 아침이에요',   emoji: '🌅', calmBg: '#B87040' };
  if (h >= 12 && h < 17) return { text: '좋은 오후예요',     emoji: '☀️', calmBg: '#5E7A48' };
  if (h >= 17 && h < 21) return { text: '평온한 저녁이에요', emoji: '🌆', calmBg: '#7A5840' };
  return                         { text: '편안한 밤 되세요',  emoji: '🌙', calmBg: '#4A3C2C' };
};

export const computeNotifTime = (bedTime: string): string => {
  const [bH, bM] = bedTime.split(':').map(Number);
  let h = bH;
  let m = bM - 30;
  if (m < 0) { m += 60; h -= 1; if (h < 0) h += 24; }
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export interface SliderDef     { key: SliderKey; label: string; emoji: string; lowText: string; highText: string; color: string; }

export const SLIDER_DEFS: SliderDef[] = [
  { key: 'mood',         label: '기분',   emoji: '😊', lowText: '매우 나쁨', highText: '매우 좋음', color: C.olive },
  { key: 'anxiety',      label: '불안',   emoji: '😰', lowText: '전혀 없음', highText: '매우 심함', color: C.gad7  },
  { key: 'irritability', label: '예민도', emoji: '😤', lowText: '전혀 없음', highText: '매우 심함', color: '#A08260' },
  { key: 'sleep',        label: '수면',   emoji: '😴', lowText: '매우 나쁨', highText: '매우 좋음', color: C.phq9  },
];

export const EMOTION_TAGS = [
  { id: 'calm',      label: '#평온함'     }, { id: 'happy',     label: '#기쁨'       },
  { id: 'depressed', label: '#우울함'     }, { id: 'anxious',   label: '#불안함'     },
  { id: 'angry',     label: '#화남'       }, { id: 'tired',     label: '#피곤함'     },
  { id: 'hopeful',   label: '#희망적'     }, { id: 'lonely',    label: '#외로움'     },
  { id: 'grateful',  label: '#감사함'     }, { id: 'confused',  label: '#혼란스러움' },
  { id: 'irritable', label: '#예민함'     }, { id: 'numb',      label: '#무감각'     },
  { id: 'excited',   label: '#설렘'       }, { id: 'stable',    label: '#안정적'     },
];

// ── Emotion Dictionary (Russell's Circumplex Model) ──────────────────────────
export interface EmotionCategory { subTitle: string; words: string[]; }
export interface Quadrant { id: string; title: string; desc: string; color: string; categories: EmotionCategory[]; }

export const EMOTION_QUADRANTS: Quadrant[] = [
  {
    id: 'Q1', title: '긍정 · 높은 에너지', desc: '활기차고 긍정적인 감정 상태입니다.', color: '#D68C45',
    categories: [
      { subTitle: '기쁨·만족', words: ['만족스럽다', '흡족하다', '흐뭇하다', '행복하다', '즐겁다', '신바람이 나다', '유쾌하다'] },
      { subTitle: '설렘·흥분', words: ['설레다', '들뜨다', '두근거리다', '짜릿하다', '부풀다', '상기되다'] },
      { subTitle: '열정·자신감', words: ['열광하다', '정열적이다', '활기차다', '자신만만하다', '의기양양하다', '당당하다'] },
      { subTitle: '성취·보람', words: ['뿌듯하다', '보람차다', '벅차다', '성취감'] },
    ],
  },
  {
    id: 'Q2', title: '긍정 · 낮은 에너지', desc: '차분하고 편안한 감정 상태입니다.', color: '#7C8C5E',
    categories: [
      { subTitle: '평온·안정', words: ['평온하다', '고요하다', '아늑하다', '따뜻하다', '포근하다', '잔잔하다', '평화롭다'] },
      { subTitle: '편안·안도', words: ['편안하다', '안도하다', '안심하다', '후련하다', '개운하다', '가뿐하다'] },
      { subTitle: '사랑·호감', words: ['좋아하다', '사랑스럽다', '소중하다', '예쁘다', '애지중지하다'] },
      { subTitle: '수용·신뢰', words: ['인정하다', '수용하다', '허용하다', '믿다', '신뢰하다', '존경하다'] },
    ],
  },
  {
    id: 'Q3', title: '부정 · 높은 에너지', desc: '격양되고 불편한 감정 상태입니다.', color: '#A34D4D',
    categories: [
      { subTitle: '분노·짜증', words: ['화가 나다', '짜증나다', '성이 나다', '부아가 나다', '얄밉다', '괘씸하다', '울화통'] },
      { subTitle: '불안·초조', words: ['불안하다', '초조하다', '조마조마하다', '안절부절못하다', '긴장하다', '스트레스'] },
      { subTitle: '공포·두려움', words: ['두렵다', '무섭다', '겁이 나다', '기겁하다', '경악하다', '떨리다'] },
      { subTitle: '혐오·비난', words: ['역겹다', '혐오스럽다', '모욕감', '원망하다', '탓하다', '복수심'] },
    ],
  },
  {
    id: 'Q4', title: '부정 · 낮은 에너지', desc: '가라앉고 소진된 감정 상태입니다.', color: '#6A8CA0',
    categories: [
      { subTitle: '우울·무기력', words: ['우울하다', '울적하다', '침울하다', '무기력하다', '지치다', '탈진하다'] },
      { subTitle: '슬픔·비통', words: ['슬프다', '구슬프다', '애통하다', '비통하다', '참담하다', '처절하다'] },
      { subTitle: '외로움·고독', words: ['외롭다', '쓸쓸하다', '적적하다', '소외감', '고립감', '상실감'] },
      { subTitle: '실망·수치심', words: ['실망하다', '낙담하다', '좌절하다', '죄책감', '수치스럽다', '후회하다'] },
    ],
  },
];
