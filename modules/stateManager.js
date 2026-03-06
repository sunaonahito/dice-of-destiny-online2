/**
 * stateManager.js
 * ゲーム状態の一元管理・LocalStorage永続化
 */

const STORAGE_KEY = 'dice_of_destiny_state_v1';

const DEFAULT_STATE = {
  sessionId: null,
  startedAt: null,
  mode: null,
  currentStage: 'intro',

  preSurvey: {
    answers: {},
    currentIndex: 0,
    completedAt: null
  },
  postSurvey: {
    answers: {},
    currentIndex: 0,
    completedAt: null
  },

  cards: [],
  story: '',

  rolls: [],
  rollPhase: {
    rollCount: 0,
    currentLossCount: 0,
    selectionMode: false,
    selectedForLoss: []
  },

  reflection: {
    recipientName: '',
    message: '',
    completedAt: null
  }
};

const StateManager = {
  state: null,

  /** 初期化（ページロード時に呼び出す） */
  init() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        this.state = JSON.parse(saved);
        return true; // 既存セッションあり
      } catch (e) {
        console.warn('StateManager: failed to parse saved state, starting fresh');
      }
    }
    this.reset();
    return false;
  },

  /** 状態をリセットして新しいセッションを開始 */
  reset() {
    this.state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    this.state.sessionId = this._generateId();
    this.state.startedAt = Date.now();
    this.save();
  },

  /** LocalStorageに保存 */
  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('StateManager: failed to save state', e);
    }
  },

  /** ステージを遷移する */
  goToStage(stageName) {
    this.state.currentStage = stageName;
    this.save();
  },

  /** カードを追加 */
  addCard(card) {
    this.state.cards.push(card);
    this.save();
  },

  /** カードを削除 */
  removeCard(cardId) {
    this.state.cards = this.state.cards.filter(c => c.id !== cardId);
    this.save();
  },

  /** カードを喪失状態にする */
  loseCards(cardIds, rollIndex) {
    this.state.cards = this.state.cards.map(c => {
      if (cardIds.includes(c.id)) {
        return { ...c, lost: true, lostAtRoll: rollIndex };
      }
      return c;
    });
    this.save();
  },

  /** ストーリーを保存 */
  setStory(text) {
    this.state.story = text;
    this.save();
  },

  /** モードを設定 */
  setMode(mode) {
    this.state.mode = mode;
    this.save();
  },

  /** ロール結果を記録 */
  addRoll(rollRecord) {
    this.state.rolls.push(rollRecord);
    this.state.rollPhase.rollCount++;
    this.save();
  },

  /** アンケート回答を保存 */
  saveSurveyAnswer(surveyType, questionId, value) {
    this.state[surveyType].answers[questionId] = value;
    this.save();
  },

  /** アンケートの現在インデックスを更新 */
  setSurveyIndex(surveyType, index) {
    this.state[surveyType].currentIndex = index;
    this.save();
  },

  /** 振り返りを保存 */
  setReflection(recipientName, message) {
    this.state.reflection.recipientName = recipientName;
    this.state.reflection.message = message;
    this.state.reflection.completedAt = Date.now();
    this.save();
  },

  /** 生存カード一覧を取得 */
  getAliveCards() {
    return this.state.cards.filter(c => !c.lost);
  },

  /** 喪失カード一覧を取得 */
  getLostCards() {
    return this.state.cards.filter(c => c.lost);
  },

  _generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
};
