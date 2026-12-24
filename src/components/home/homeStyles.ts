// 홈 화면 공통 스타일·색·크기 — 홈 부품(src/components/home/*)이 함께 쓴다.
// (app/(tabs)/index.tsx 에서 옮김. 크기는 본문 열 폭 기준 — src/styles/layout.ts)
import { StyleSheet } from 'react-native';
import { C as _C } from '../../styles/theme';
import { contentWidth } from '../../styles/layout';

// ── Layout constants ──────────────────────────────────────────────────────────
export const SCREEN_W = contentWidth();   // 본문 열 폭 (넓은 화면에선 창 폭이 아님)
export const CARD_MX  = 20;
export const CARD_PAD = 16;
export const THUMB_R  = 14;
export const THUMB_D  = THUMB_R * 2;
export const TRACK_W  = SCREEN_W - CARD_MX * 2 - CARD_PAD * 2;
export const USABLE_W = TRACK_W - THUMB_D;

// ── Color palette ─────────────────────────────────────────────────────────────
export const C = {
  ..._C,
  oliveDark:  _C.oliveDark,
  warmGray:   _C.textMuted,
  warmGrayBg: _C.card,
  textMuted:  _C.textMuted,
} as const;

// ── Styles ────────────────────────────────────────────────────────────────────
export const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: C.bg },
  flex:    { flex: 1 },
  scroll:  { flex: 1 },
  content: { paddingHorizontal: CARD_MX, paddingTop: 8, paddingBottom: 16 },

  // Calm Zone
  calmZoneShadow: { borderRadius: 22, marginBottom: 14, shadowOffset: { width: 0, height: 7 }, shadowOpacity: 0.32, shadowRadius: 18, elevation: 7 },
  calmZone:    { borderRadius: 22, padding: 14, overflow: 'hidden', position: 'relative', borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)' },
  calmHighlight: { position: 'absolute', top: 0, left: 0, right: 0, height: 1.5, backgroundColor: 'rgba(255,255,255,0.55)' },
  calmRow:     { flexDirection: 'row', alignItems: 'center' },
  calmLeft:    { flex: 1, paddingRight: 8 },
  calmRight:   { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'transparent' },
  calmTreeInfo:{ flex: 1, justifyContent: 'center', gap: 5 },
  calmEmoji:   { fontSize: 16, marginBottom: 4 },
  calmGreeting:{ fontSize: 14, fontWeight: '500', color: C.white, marginBottom: 2, letterSpacing: -0.1 },
  calmDate:    { fontSize: 10, color: 'rgba(255,255,255,0.60)', marginBottom: 6 },
  calmQuestion:{ fontSize: 12, color: 'rgba(255,255,255,0.78)', fontWeight: '400', lineHeight: 18 },

  // Olive Tree Tamagotchi
  careBadge:            { backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 10, alignSelf: 'flex-start' },
  careBadgeText:        { fontSize: 10, color: C.white, fontWeight: '500' },
  treeContainer:        { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', position: 'relative', backgroundColor: 'transparent', overflow: 'visible' },
  treeImage:            { width: 44, height: 44, backgroundColor: 'transparent', overflow: 'visible' },
  treeMessage:          { fontSize: 10, color: 'rgba(255,255,255,0.72)', lineHeight: 14, fontWeight: '400' },
  treeMessageHarvest:   { color: '#FFCF60', fontWeight: '600' },
  treeMessageWithered:  { color: 'rgba(255,255,255,0.45)', fontStyle: 'italic' },

  // Anxiety banner
  anxietyBanner:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(99,119,70,0.12)', borderRadius: 20, paddingVertical: 15, paddingHorizontal: 18, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(99,119,70,0.35)', shadowColor: C.olive, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.12, shadowRadius: 10, elevation: 3 },
  anxietyBannerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  anxietyBannerTitle:{ fontSize: 14, fontWeight: '500', color: C.oliveDark },
  anxietyBannerDesc: { fontSize: 13, color: C.oliveDark, marginTop: 2, lineHeight: 19 },

  // Section heading
  sectionHeading: { fontSize: 16, fontWeight: '500', color: C.text, marginBottom: 4, letterSpacing: -0.1 },
  sectionSub:     { fontSize: 13, color: C.textMuted, marginBottom: 16, lineHeight: 20 },

  // Card
  card:      { backgroundColor: C.card, borderRadius: 26, padding: CARD_PAD + 2, marginBottom: 18, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(231,221,203,0.85)', shadowColor: C.olive, shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.18, shadowRadius: 14, elevation: 5 },
  cardTitle: { fontSize: 16, fontWeight: '500', color: C.text, marginBottom: 4, letterSpacing: -0.1 },
  cardDesc:  { fontSize: 13, color: C.textMuted, marginBottom: 18, lineHeight: 20 },

  // Sliders
  sliderRow:     { paddingVertical: 10 },
  sliderDivider: { borderBottomWidth: 0.5, borderBottomColor: C.border },
  sliderTop:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sliderMeta:    { flexDirection: 'row', alignItems: 'center', gap: 7 },
  emoji:         { fontSize: 17 },
  sliderLabel:   { fontSize: 13, fontWeight: '500', color: C.text },
  badge:         { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  badgeText:     { fontSize: 12, fontWeight: '600' },
  axisRow:       { flexDirection: 'row', justifyContent: 'space-between', marginTop: 7 },
  axisText:      { fontSize: 10, color: C.textMuted },

  // Chips
  chipWrap:    { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 10 },
  chip:        { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 22, backgroundColor: C.warmGrayBg, borderWidth: 1, borderColor: C.border },
  chipOn:      { backgroundColor: C.oliveFaded, borderColor: C.olive },
  chipText:    { fontSize: 13, color: C.warmGray, fontWeight: '400' },
  chipTextOn:  { color: C.oliveDark, fontWeight: '500' },

  // Note input
  input:     { minHeight: 104, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 16, fontSize: 14, color: C.text, backgroundColor: C.bg, lineHeight: 23 },
  charCount: { fontSize: 11, color: C.textMuted, textAlign: 'right', marginTop: 7 },

  // Save button
  saveBtn:     { borderRadius: 100, paddingVertical: 17, alignItems: 'center', shadowColor: C.olive, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 4 },
  saveBtnText: { fontSize: 16, fontWeight: '500', color: C.white, letterSpacing: 0.3 },

  // Modal
  modalSafe:    { flex: 1, backgroundColor: C.bg },
  modalHeader:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, backgroundColor: C.card, borderBottomWidth: 0.5, borderBottomColor: C.border },
  modalCloseBtn:{ paddingVertical: 4, paddingHorizontal: 8 },
  modalCloseTxt:{ fontSize: 15, color: C.warmGray },
  modalTitle:   { fontSize: 16, fontWeight: '500', color: C.text, letterSpacing: -0.1 },
  modalContent: { paddingHorizontal: 24, paddingTop: 26, paddingBottom: 44 },

  // Compact sleep row
  sleepCompactRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 11, paddingHorizontal: 14,
    backgroundColor: C.card, borderRadius: 16,
    borderWidth: 0.5, borderColor: C.border, marginBottom: 18,
  },
  sleepCompactText: { flex: 1, fontSize: 12, color: C.textMuted },

  // Card title + mini button row
  cardTitleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 0 },
  assessMiniBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 9, paddingVertical: 5, borderRadius: 10,
    backgroundColor: C.oliveFaded,
    borderWidth: 0.5, borderColor: 'rgba(99,119,70,0.35)',
    marginLeft: 8,
  },
  assessMiniBtnText: { fontSize: 11, color: C.olive, fontWeight: '500' },
  cardHighlightStrip: { position: 'absolute', top: 0, left: 0, right: 0, height: 1, backgroundColor: 'rgba(255,255,255,0.85)' },

  // Emotion Dictionary modal — entry button
  emotionDictBtn:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 14, paddingVertical: 13, paddingHorizontal: 16, borderRadius: 16, backgroundColor: C.oliveFaded, borderWidth: 1, borderColor: C.olive + '44' },
  emotionDictBtnText: { fontSize: 14, fontWeight: '500', color: C.oliveDark },

  // Emotion Dictionary modal — step guide & badges
  dictStepGuide:   { fontSize: 14, color: C.warmGray, lineHeight: 22, marginBottom: 22, textAlign: 'center', fontStyle: 'italic' },
  dictBackBtn:     { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 18 },
  dictBackTxt:     { fontSize: 14, color: C.warmGray },
  dictStepBadge:   { alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20, marginBottom: 14 },
  dictStepBadgeTxt:{ fontSize: 13, fontWeight: '600' },

  // Emotion Dictionary modal — Circumplex Model (X-Y Grid)
  circumplexWrapper:  { position: 'relative', width: '100%', aspectRatio: 1, marginTop: 30, marginBottom: 20 },
  axisX:              { position: 'absolute', top: '50%', left: -10, right: -10, height: 1.5, backgroundColor: C.border, zIndex: -1, transform: [{ translateY: -1 }] },
  axisY:              { position: 'absolute', left: '50%', top: -10, bottom: -10, width: 1.5, backgroundColor: C.border, zIndex: -1, transform: [{ translateX: -1 }] },
  axisLabel:          { position: 'absolute', fontSize: 12, fontWeight: '500', color: C.warmGray, backgroundColor: C.bg, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  axisLabelTop:       { top: -24, left: '50%', transform: [{ translateX: -36 }] },
  axisLabelBottom:    { bottom: -24, left: '50%', transform: [{ translateX: -36 }] },
  axisLabelLeft:      { top: '50%', left: -20, transform: [{ translateY: -10 }] },
  axisLabelRight:     { top: '50%', right: -20, transform: [{ translateY: -10 }] },
  quadrantContainer:  { flex: 1, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignContent: 'space-between' },
  quadrantBox:        { width: '48%', height: '48%', borderRadius: 22, padding: 10, borderWidth: 1.5, justifyContent: 'center', alignItems: 'center' },
  quadrantBoxTitle:   { fontSize: 16, fontWeight: '600', marginBottom: 6 },
  quadrantBoxDesc:    { fontSize: 12, color: C.textMuted, textAlign: 'center', lineHeight: 17 },

  // Emotion Dictionary modal — category list
  categoryList: { gap: 10 },
  categoryCard: { backgroundColor: C.card, borderRadius: 16, padding: 18, borderLeftWidth: 3 },
  categoryTitle:{ fontSize: 15, fontWeight: '500', color: C.text, marginBottom: 4 },
  categoryWords:{ fontSize: 13, color: C.textMuted, lineHeight: 20 },

  // Sleep settings modal
  sleepInputCard: { backgroundColor: C.card, borderRadius: 26, borderWidth: 1, borderColor: 'rgba(231,221,203,0.85)', padding: 22, marginBottom: 18, shadowColor: C.olive, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.14, shadowRadius: 12, elevation: 4 },
  sleepInputLabel:{ fontSize: 15, fontWeight: '500', color: C.text, marginBottom: 10 },
  sleepInput:     { borderWidth: 1, borderColor: C.border, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 22, fontWeight: '600', color: C.text, backgroundColor: C.bg, textAlign: 'center', letterSpacing: 2 },
  sleepInputHint: { fontSize: 12, color: C.textMuted, marginTop: 7, lineHeight: 18 },
  sleepDivider:   { height: 0.5, backgroundColor: C.border, marginVertical: 20 },
  sleepPreviewBox:{ backgroundColor: C.oliveFaded, borderRadius: 14, padding: 15, marginBottom: 18, borderWidth: 1, borderColor: C.olive + '38' },
  sleepPreviewText:{ fontSize: 13, color: C.oliveDark, fontWeight: '400', textAlign: 'center', lineHeight: 20 },

  // ── Check-in card ─────────────────────────────────────────────────────────
  checkInCard: {
    flexDirection:    'row',
    alignItems:       'center',
    justifyContent:   'space-between',
    backgroundColor:  C.card,
    borderRadius:     22,
    borderWidth:      1,
    borderColor:      'rgba(99,119,70,0.38)',
    paddingHorizontal: 18,
    paddingVertical:  16,
    marginBottom:     14,
    shadowColor:      C.olive,
    shadowOffset:     { width: 0, height: 4 },
    shadowOpacity:    0.14,
    shadowRadius:     12,
    elevation:        4,
  },
  checkInLeft: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           12,
    flex:          1,
  },
  checkInIcon:  { fontSize: 26 },
  checkInTitle: { fontSize: 15, fontWeight: '700', color: C.text, marginBottom: 2 },
  checkInDesc:  { fontSize: 12, color: C.textMuted },

  routineCard: {
    backgroundColor:  C.card,
    borderRadius:     26,
    borderWidth:      1,
    borderColor:      'rgba(231,221,203,0.85)',
    paddingHorizontal: CARD_PAD + 2,
    paddingTop:       14,
    paddingBottom:    6,
    marginBottom:     18,
    shadowColor:      C.olive,
    shadowOffset:     { width: 0, height: 4 },
    shadowOpacity:    0.14,
    shadowRadius:     12,
    elevation:        4,
  },
  routineProgressTrack: {
    height:          4,
    backgroundColor: C.border,
    borderRadius:    2,
    overflow:        'hidden',
    marginBottom:    6,
  },
  routineProgressFill: {
    height:          4,
    backgroundColor: C.olive,
    borderRadius:    2,
  },
  routineProgressLabel: {
    fontSize:     11,
    color:        C.textMuted,
    fontWeight:   '500',
    textAlign:    'right',
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  routineItem: {
    paddingVertical: 2,
  },
  routineItemBorder: {
    borderTopWidth: 0.5,
    borderTopColor: C.border,
  },
  routineItemInner: {
    flexDirection:  'row',
    alignItems:     'flex-start',
    gap:            10,
    paddingVertical: 10,
  },
  routineLabel: {
    fontSize:   14,
    color:      C.text,
    lineHeight: 20,
  },
  routineLabelDone: {
    color:          C.textMuted,
    textDecorationLine: 'line-through',
  },
  routineAllDone: {
    borderTopWidth:  0.5,
    borderTopColor:  C.border,
    paddingVertical: 12,
    alignItems:      'center',
  },
  routineAllDoneText: {
    fontSize:   13,
    color:      C.olive,
    fontWeight: '500',
  },

  // Section heading row (heading + settings icon)
  sectionHeadingRow: {
    flexDirection:     'row',
    alignItems:        'center',
    justifyContent:    'space-between',
    marginBottom:      4,
  },
  routineHeaderBtns: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           6,
  },
  routineGoalBtn: {
    flexDirection:     'row',
    alignItems:        'center',
    paddingHorizontal: 10,
    paddingVertical:   5,
    borderRadius:      12,
    backgroundColor:   C.oliveFaded,
    borderWidth:       1,
    borderColor:       C.olive + '55',
  },
  routineGoalBtnText: {
    fontSize:   12,
    fontWeight: '600',
    color:      C.oliveDark,
  },
  routineSettingsBtn: { padding: 4 },

  // Empty state
  routineLabelWrap: {
    flexDirection: 'row',
    alignItems:    'flex-start',
    flex:          1,
    gap:           6,
  },
  routineLabelCol: {
    flex:    1,
    gap:     4,
  },
  // 목표 배지
  routineGoalBadge: {
    alignSelf:       'flex-start',
    backgroundColor: C.oliveFaded,
    borderWidth:     1,
    borderColor:     C.olive + '55',
    borderRadius:    999,
    paddingHorizontal: 8,
    paddingVertical:   2,
  },
  routineGoalBadgeText: {
    fontSize:   10,
    color:      C.olive,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  // Empty State
  routineEmptyDesc: {
    fontSize:   13,
    color:      C.textMuted,
    marginTop:  6,
    textAlign:  'center',
    lineHeight: 20,
  },
  routineGoalCta: {
    marginTop:       16,
    backgroundColor: C.olive,
    borderRadius:    999,
    paddingVertical:  13,
    paddingHorizontal: 20,
    shadowColor:     C.olive,
    shadowOpacity:   0.3,
    shadowRadius:    10,
    shadowOffset:    { width: 0, height: 5 },
    elevation:       5,
  },
  routineGoalCtaText: {
    fontSize:   14,
    fontWeight: '700',
    color:      C.bg,
    textAlign:  'center',
    letterSpacing: -0.2,
  },
  routineEmptyWrap: {
    paddingVertical: 24,
    alignItems:      'center',
    gap:             12,
  },
  routineEmptyText: {
    fontSize: 14,
    color:    C.textMuted,
  },
  routineEmptyBtn: {
    paddingHorizontal: 20,
    paddingVertical:   10,
    borderRadius:      20,
    backgroundColor:   C.oliveFaded,
    borderWidth:       1,
    borderColor:       C.olive,
  },
  routineEmptyBtnText: {
    fontSize:   14,
    fontWeight: '500',
    color:      C.oliveDark,
  },

  // Item emoji
  routineItemEmoji: { fontSize: 16 },

  // Counter widget
  routineCounter: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           6,
  },
  routineCounterBtn: {
    width:           30,
    height:          30,
    borderRadius:    15,
    alignItems:      'center',
    justifyContent:  'center',
    backgroundColor: C.border,
  },
  routineCounterBtnText: {
    fontSize:   18,
    color:      C.text,
    fontWeight: '500',
    lineHeight: 22,
  },
  routineCounterText: {
    fontSize:   13,
    color:      C.textMuted,
    fontWeight: '500',
    minWidth:   36,
    textAlign:  'center',
  },

  // Edit modal — section labels
  routineEditSectionLabel: {
    fontSize:      12,
    fontWeight:    '600',
    color:         C.textMuted,
    letterSpacing: 0.5,
    marginBottom:  10,
  },
  routineEditSectionMargin: { marginTop: 24 },

  // Edit modal — current item row
  routineEditItem: {
    flexDirection:     'row',
    alignItems:        'center',
    justifyContent:    'space-between',
    paddingVertical:   12,
    borderBottomWidth: 0.5,
    borderBottomColor: C.border,
  },
  routineEditItemLabel: {
    fontSize:    14,
    color:       C.text,
    flex:        1,
    paddingRight: 8,
  },
  routineDeleteBtn: { padding: 4 },

  // Edit modal — add form
  routineAddForm: {
    backgroundColor: C.card,
    borderRadius:    20,
    borderWidth:     0.5,
    borderColor:     C.border,
    padding:         16,
    marginBottom:    12,
  },
  routineAddRow: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            8,
    marginBottom:   12,
  },
  routineEmojiInput: {
    width:           52,
    height:          44,
    borderRadius:    12,
    borderWidth:     1,
    borderColor:     C.border,
    textAlign:       'center',
    fontSize:        20,
    color:           C.text,
    backgroundColor: C.bg,
  },
  routineLabelInput: {
    flex:            1,
    height:          44,
    borderRadius:    12,
    borderWidth:     1,
    borderColor:     C.border,
    paddingHorizontal: 14,
    fontSize:        14,
    color:           C.text,
    backgroundColor: C.bg,
  },
  routineTargetRow: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            12,
    marginBottom:   16,
  },
  routineTargetLabel: {
    fontSize: 14,
    color:    C.text,
    flex:     1,
  },
  routineTargetCount: {
    fontSize:   16,
    fontWeight: '600',
    color:      C.text,
    minWidth:   28,
    textAlign:  'center',
  },
  routineAddBtn: {
    backgroundColor: C.olive,
    borderRadius:    14,
    paddingVertical: 13,
    alignItems:      'center',
  },
  routineAddBtnText: {
    fontSize:   15,
    fontWeight: '500',
    color:      C.white,
  },
});
