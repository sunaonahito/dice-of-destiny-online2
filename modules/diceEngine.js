/**
 * diceEngine.js
 * CSS 3Dサイコロのアニメーション制御
 */

const DiceEngine = {
  MIN_ROLLS: 4,

  isRolling: false,
  totalRotation: { x: 0, y: 0 },

  /**
   * サイコロを振る
   * @param {string} mode - 'easy' | 'hard'
   * @returns {Promise<{diceResult: number, lossCount: number}>}
   */
  async roll(mode) {
    if (this.isRolling) return null;
    this.isRolling = true;

    const diceEl = document.getElementById('dice');
    if (!diceEl) return null;

    // ボタン無効化
    const rollBtn = document.getElementById('btn-roll-dice');
    if (rollBtn) rollBtn.disabled = true;

    // サイコロ目（1-6）
    const result = Math.floor(Math.random() * 6) + 1;

    // モードに応じた喪失枚数（カード残数を超えないようにクランプ）
    const aliveCount = StateManager.getAliveCards().length;
    let rawLoss = mode === 'hard' ? result + 2 : result;
    const lossCount = Math.min(rawLoss, aliveCount);

    // ランダムスピン（見た目演出のみ、面精度より流れを重視）
    const spins = Math.floor(Math.random() * 3) + 3; // 3~5周
    this.totalRotation.x += spins * 360 + Math.floor(Math.random() * 270);
    this.totalRotation.y += spins * 360 + Math.floor(Math.random() * 270);

    // シェイクエフェクト（振り始めの演出）
    diceEl.parentElement.classList.add('dice-rolling-shake');
    setTimeout(() => diceEl.parentElement.classList.remove('dice-rolling-shake'), 400);

    // 回転アニメーション適用
    diceEl.style.transition = 'transform 2.2s cubic-bezier(0.17, 0.84, 0.44, 1)';
    diceEl.style.transform = `rotateX(${this.totalRotation.x}deg) rotateY(${this.totalRotation.y}deg)`;

    // アニメーション完了まで待機
    await this.waitFor(2300);

    this.isRolling = false;
    if (rollBtn) rollBtn.disabled = false;

    return { diceResult: result, lossCount };
  },

  /** 最低ロール数を達成しているか */
  canProceedToReflection() {
    return StateManager.state.rollPhase.rollCount >= this.MIN_ROLLS;
  },

  /** 残りカードがなければ強制終了 */
  shouldForceEnd() {
    return StateManager.getAliveCards().length === 0;
  },

  waitFor(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
};
