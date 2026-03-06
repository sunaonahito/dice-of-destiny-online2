/**
 * uiController.js
 * 画面遷移・共通UI（トースト・進捗バー）・星空背景
 */

const STAGES = [
  'intro',
  'card-creation',
  'story-writing',
  'mode-select',
  'dice-rolling',
  'card-selection',
  'reflection',
  'ending',
  'complete'
];

const UIController = {
  _transitioning: false,

  /** 星空背景を初期化 */
  initStars() {
    const bg = document.getElementById('stars-bg');
    if (!bg) return;
    const count = 80;
    for (let i = 0; i < count; i++) {
      const star = document.createElement('div');
      star.className = 'star';
      const size = Math.random() * 3 + 1;
      star.style.cssText = [
        `width: ${size}px`,
        `height: ${size}px`,
        `left: ${Math.random() * 100}%`,
        `top: ${Math.random() * 100}%`,
        `--duration: ${Math.random() * 4 + 2}s`,
        `--delay: ${Math.random() * 4}s`
      ].join(';');
      bg.appendChild(star);
    }
  },

  /**
   * ステージ遷移
   * @param {string} stageName - 遷移先ステージ名
   */
  async transitionTo(stageName) {
    if (this._transitioning) return;
    this._transitioning = true;

    const currentEl = document.querySelector('.stage.active');
    const nextEl = document.getElementById(`stage-${stageName}`);

    if (!nextEl) {
      console.error(`UIController: stage "${stageName}" not found`);
      this._transitioning = false;
      return;
    }

    // フェードアウト
    if (currentEl) {
      currentEl.classList.add('stage-exiting');
      await this._wait(400);
      currentEl.classList.remove('active', 'stage-exiting');
      currentEl.style.display = 'none';
    }

    // フェードイン
    nextEl.style.display = '';
    nextEl.style.opacity = '0';
    nextEl.style.transform = 'translateX(20px)';
    nextEl.classList.add('active');

    // 少し待ってからアニメーション開始
    await this._wait(20);
    nextEl.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    nextEl.style.opacity = '1';
    nextEl.style.transform = 'translateX(0)';

    await this._wait(420);
    nextEl.style.transition = '';
    nextEl.style.opacity = '';
    nextEl.style.transform = '';

    StateManager.goToStage(stageName);
    this.updateProgressBar(stageName);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    this._transitioning = false;
  },

  /** グローバル進捗バーを更新 */
  updateProgressBar(stageName) {
    const idx = STAGES.indexOf(stageName);
    if (idx < 0) return;
    const pct = Math.round((idx / (STAGES.length - 1)) * 100);
    const bar = document.getElementById('global-progress-bar');
    if (bar) bar.style.width = pct + '%';

    const container = document.getElementById('global-progress');
    if (container) container.setAttribute('aria-valuenow', pct);
  },

  /**
   * トースト通知を表示する
   * @param {string} message
   * @param {'info'|'error'|'success'} type
   */
  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.setAttribute('role', 'alert');
    container.appendChild(toast);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        toast.classList.add('toast-visible');
      });
    });

    setTimeout(() => {
      toast.classList.remove('toast-visible');
      toast.addEventListener('transitionend', () => toast.remove(), { once: true });
    }, 3000);
  },

  _wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
};
