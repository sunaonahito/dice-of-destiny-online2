/**
 * cardManager.js
 * カードの作成・DOM描画・削除・喪失操作
 */

const CardManager = {
  CATEGORIES: {
    item:   { label: '物品',   icon: '🎁', color: 'var(--color-item)' },
    person: { label: '人物',   icon: '👤', color: 'var(--color-person)' },
    place:  { label: '場所',   icon: '🏠', color: 'var(--color-place)' },
    event:  { label: '出来事', icon: '🎉', color: 'var(--color-event)' },
    goal:   { label: '目標',   icon: '🎯', color: 'var(--color-goal)' }
  },

  CATEGORY_HINTS: {
    item:   '例: お気に入りの物、趣味の道具、思い出の品...',
    person: '例: 家族、友人、恩人、大切なパートナー...',
    place:  '例: 実家、よく行く場所、思い出の地...',
    event:  '例: 大切な記念日、転機となった出来事...',
    goal:   '例: 将来の夢、達成したいこと、大切にしている価値観...'
  },

  MAX_CARDS: 25,
  MIN_CARDS: 5,

  currentCategory: null, // 初期状態は未選択

  /** 選択中のカテゴリを切り替える */
  setCategory(category) {
    this.currentCategory = category;
    document.getElementById('category-hint').textContent = this.CATEGORY_HINTS[category];
    
    // カテゴリに応じたプレースホルダー
    const placeholders = {
      item:   '大切なものを入力...',
      person: '大切な人を入力...',
      place:  '大切な場所を入力...',
      event:  '大切な出来事を入力...',
      goal:   '大切な目標を入力...'
    };

    // 入力欄を有効化し、プレースホルダーを更新
    const input = document.getElementById('card-input');
    const btn = document.getElementById('btn-add-card');
    if (input) {
      input.disabled = false;
      input.placeholder = placeholders[category] || '大切なものを入力...';
      input.focus();
    }
    if (btn) btn.disabled = false;
  },

  /** カードを追加する */
  addCard(label) {
    const cards = StateManager.state.cards;

    if (cards.length >= this.MAX_CARDS) {
      UIController.showToast('カードは最大25枚までです', 'error');
      return null;
    }

    const trimmed = label.trim();
    if (!trimmed) {
      UIController.showToast('内容を入力してください', 'error');
      return null;
    }

    const newCard = {
      id: StateManager._generateId(),
      category: this.currentCategory,
      label: trimmed,
      story: '',
      lost: false,
      lostAtRoll: null
    };

    StateManager.addCard(newCard);
    this.renderCard(newCard, 'card-grid', true);
    this.updateCardCount();
    this.updateNextButton();
    return newCard;
  },

  /** カードを削除する */
  removeCard(cardId) {
    const el = document.querySelector(`#card-grid [data-id="${cardId}"]`);
    if (el) {
      el.classList.add('card-removing');
      el.addEventListener('animationend', () => {
        el.remove();
        StateManager.removeCard(cardId);
        this.updateCardCount();
        this.updateNextButton();
      }, { once: true });
    }
  },

  /** カードをDOM上に描画する */
  renderCard(card, containerId, animate = false, selectable = false) {
    const cat = this.CATEGORIES[card.category];
    const container = document.getElementById(containerId);
    if (!container) return;

    const el = document.createElement('div');
    el.className = `card${animate ? '' : ''}`;
    el.dataset.id = card.id;
    el.dataset.category = card.category;
    el.dataset.lost = card.lost ? 'true' : 'false';
    el.setAttribute('role', 'listitem');

    if (!animate) {
      el.style.animation = 'none';
    }

    el.innerHTML = `
      <span class="card-icon">${cat.icon}</span>
      <p class="card-label">${this.escapeHtml(card.label)}</p>
      <span class="card-category-badge">${cat.label}</span>
      ${!selectable ? `<button class="card-delete-btn" data-id="${card.id}" aria-label="${this.escapeHtml(card.label)}を削除">✕</button>` : ''}
    `;

    if (!selectable) {
      el.querySelector('.card-delete-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        this.removeCard(card.id);
      });
    }

    container.appendChild(el);
    return el;
  },

  /** カード作成グリッドを全再描画する */
  renderAllCards() {
    const container = document.getElementById('card-grid');
    if (!container) return;
    container.innerHTML = '';
    StateManager.state.cards.forEach(card => {
      this.renderCard(card, 'card-grid', false, false);
    });
    this.updateCardCount();
    this.updateNextButton();
  },

  /** カード選択グリッド（喪失フェーズ用）を描画する */
  renderSelectableCards() {
    const container = document.getElementById('card-grid-selection');
    if (!container) return;
    container.innerHTML = '';

    const alive = StateManager.getAliveCards();
    alive.forEach(card => {
      const el = this.renderCard(card, 'card-grid-selection', false, true);
      if (el) {
        el.setAttribute('role', 'checkbox');
        el.setAttribute('aria-checked', 'false');
        el.style.cursor = 'pointer';
      }
    });
  },

  /** ストーリー画面のカードチップを描画する */
  renderCardChips(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    StateManager.state.cards.forEach(card => {
      const cat = this.CATEGORIES[card.category];
      const chip = document.createElement('button');
      chip.className = 'card-chip';
      if (card.story && card.story.trim()) {
        chip.classList.add('story-completed');
      }
      chip.dataset.id = card.id;
      chip.innerHTML = `
        <span class="chip-status">${card.story && card.story.trim() ? '✓' : ''}</span>
        ${cat.icon} ${this.escapeHtml(card.label)}
      `;
      chip.addEventListener('click', () => {
        this.addStoryInput(card);
      });
      container.appendChild(chip);
    });
  },

  /** チップの完了状態を更新 */
  updateChipStatus(cardId, hasStory) {
    const chip = document.querySelector(`.card-chip[data-id="${cardId}"]`);
    if (chip) {
      const status = chip.querySelector('.chip-status');
      if (hasStory) {
        chip.classList.add('story-completed');
        if (status) status.textContent = '✓';
      } else {
        chip.classList.remove('story-completed');
        if (status) status.textContent = '';
      }
    }
  },

  /** 個別のストーリー入力エリアを追加・フォーカス */
  addStoryInput(card) {
    const container = document.getElementById('story-inputs-container');
    if (!container) return;

    // すでにあるかチェック
    let existing = document.querySelector(`.story-input-item[data-id="${card.id}"]`);
    if (existing) {
      existing.scrollIntoView({ behavior: 'smooth', block: 'center' });
      existing.querySelector('textarea').focus();
      return;
    }

    const cat = this.CATEGORIES[card.category];
    const item = document.createElement('div');
    item.className = 'story-input-item';
    item.dataset.id = card.id;

    item.innerHTML = `
      <div class="story-input-header">
        <span class="card-icon">${cat.icon}</span>
        <span class="story-input-label">${this.escapeHtml(card.label)}</span>
        <span class="story-status-badge">${card.story && card.story.trim() ? '記述済み' : ''}</span>
        <button class="btn-re-edit" style="display: ${card.story && card.story.trim() ? 'inline-flex' : 'none'}">再編集</button>
      </div>
      <textarea class="story-textarea-individual" 
        ${card.story && card.story.trim() ? 'disabled' : ''}
        placeholder="${this.escapeHtml(card.label)}との思い出や、大切に思っている理由を書いてください..."></textarea>
    `;

    const textarea = item.querySelector('textarea');
    const badge = item.querySelector('.story-status-badge');
    const reEditBtn = item.querySelector('.btn-re-edit');
    textarea.value = card.story || '';
    
    // 入力時に即保存（内部データのみ）
    textarea.addEventListener('input', (e) => {
      card.story = e.target.value;
      StateManager.save();
    });

    // 入力欄からフォーカスが外れたときに「記述済み」判定を行いロックする
    textarea.addEventListener('blur', (e) => {
      const val = e.target.value.trim();
      if (!val) return;

      // 状態更新
      badge.textContent = '記述済み';
      textarea.disabled = true; // 入力不可にする
      reEditBtn.style.display = 'inline-flex'; // 再編集ボタンを表示
      this.updateChipStatus(card.id, true);
    });

    // 再編集ボタンの処理
    reEditBtn.addEventListener('click', () => {
      textarea.disabled = false; // 再入力可能にする
      textarea.focus();
      badge.textContent = '';
      reEditBtn.style.display = 'none'; // 再編集ボタンを隠す
      this.updateChipStatus(card.id, false);
    });

    container.appendChild(item);
    item.scrollIntoView({ behavior: 'smooth', block: 'center' });
    textarea.focus();
  },

  /** 既存のストーリー入力をすべて描画する（再開用） */
  renderAllStoryInputs() {
    const container = document.getElementById('story-inputs-container');
    if (container) container.innerHTML = '';
    
    StateManager.state.cards.forEach(card => {
      if (card.story) {
        this.addStoryInput(card);
      }
    });
  },

  /** 残存カードチップ（振り返り画面用）を描画する */
  renderRemainingChips() {
    const container = document.getElementById('remaining-card-chips');
    if (!container) return;
    container.innerHTML = '';

    const alive = StateManager.getAliveCards();
    if (alive.length === 0) {
      container.innerHTML = '<span style="color: var(--color-text-muted); font-size: 0.9rem;">（なし）</span>';
      return;
    }

    alive.forEach(card => {
      const cat = this.CATEGORIES[card.category];
      const chip = document.createElement('span');
      chip.className = 'card-chip';
      chip.style.cursor = 'default';
      chip.innerHTML = `${cat.icon} ${this.escapeHtml(card.label)}`;
      container.appendChild(chip);
    });
  },

  /** 喪失カードチップ（振り返り画面用）を描画する */
  renderLostChips() {
    const container = document.getElementById('lost-card-chips');
    if (!container) return;
    container.innerHTML = '';

    const lost = StateManager.getLostCards();
    if (lost.length === 0) {
      container.innerHTML = '<span style="color: var(--color-text-muted); font-size: 0.9rem;">（なし）</span>';
      return;
    }

    lost.forEach(card => {
      const cat = this.CATEGORIES[card.category];
      const chip = document.createElement('span');
      chip.className = 'card-chip';
      chip.style.cursor = 'default';
      chip.innerHTML = `${cat.icon} ${this.escapeHtml(card.label)}`;
      container.appendChild(chip);
    });
  },

  /** カード枚数表示を更新 */
  updateCardCount() {
    const count = StateManager.state.cards.length;
    const el = document.getElementById('card-count-display');
    if (el) el.textContent = count;
  },

  /** 「次へ」ボタンの有効/無効を更新 */
  updateNextButton() {
    const btn = document.getElementById('btn-to-story');
    const msg = document.getElementById('card-validation-msg');
    const count = StateManager.state.cards.length;

    if (btn) btn.disabled = count < this.MIN_CARDS;
    if (msg) {
      msg.textContent = count < this.MIN_CARDS
        ? `あと${this.MIN_CARDS - count}枚追加してください（最低${this.MIN_CARDS}枚必要）`
        : '';
    }
  },

  escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;',
      '"': '&quot;', "'": '&#039;'
    }[m]));
  }
};
