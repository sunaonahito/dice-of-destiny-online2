/**
 * script.js
 * エントリーポイント: 全モジュールのイベント結合と初期化
 */

document.addEventListener('DOMContentLoaded', () => {
  // 初期化
  UIController.initStars();
  StateManager.init();
  UIController.updateProgressBar(StateManager.state.currentStage);

  // =========================================================
  // Stage 0: イントロ
  // =========================================================
  const narratorMessages = [
    'あなたにとって、大切なものは何ですか？',
    '人はいつか、大切なものを失います。',
    'それを知ったとき、あなたは何を感じるでしょうか。',
    'これは、喪失を通じて「今」の価値を見つめなおす体験です。',
    '準備ができたら、始めましょう。'
  ];

  let narratorIndex = 0;
  let typeTimer = null;

  function typeNarratorText(text, onComplete) {
    const el = document.getElementById('narrator-text');
    const cursor = document.querySelector('.cursor-blink');
    if (!el) return;

    el.textContent = '';
    let i = 0;

    clearInterval(typeTimer);
    typeTimer = setInterval(() => {
      el.textContent += text[i];
      i++;
      if (i >= text.length) {
        clearInterval(typeTimer);
        if (onComplete) setTimeout(onComplete, 800);
      }
    }, 50);
  }

  function showNextNarrator() {
    if (narratorIndex < narratorMessages.length) {
      typeNarratorText(narratorMessages[narratorIndex], () => {
        narratorIndex++;
        if (narratorIndex < narratorMessages.length) {
          setTimeout(showNextNarrator, 600);
        } else {
          // 全メッセージ表示完了
          const btns = document.getElementById('intro-buttons');
          const note = document.querySelector('.safety-note');
          if (btns) {
            btns.style.display = 'flex';
            btns.style.animation = 'fade-in-up 0.5s ease';
          }
          if (note) {
            note.style.display = '';
          }
        }
      });
    }
  }

  // イントロ開始
  setTimeout(showNextNarrator, 800);

  // 体験を新しく開始（データを完全にリセット）
  document.getElementById('btn-start-game')?.addEventListener('click', () => {
    if (confirm('以前のデータがある場合、すべて消去して新しく開始します。よろしいですか？')) {
      StateManager.reset();
      UIController.transitionTo('card-creation');
    }
  });

  // 事前アンケートのみ
  document.getElementById('btn-to-pre-survey')?.addEventListener('click', () => {
    UIController.transitionTo('pre-survey').then(() => {
      SurveyManager.render('preSurvey');
    });
  });

  // =========================================================
  // Stage 1: 事前アンケート
  // =========================================================
  document.getElementById('btn-survey-pre-next')?.addEventListener('click', () => {
    SurveyManager.next('preSurvey');
  });

  document.getElementById('btn-survey-pre-prev')?.addEventListener('click', () => {
    SurveyManager.prev('preSurvey');
  });

  // =========================================================
  // Stage 2: カード作成
  // =========================================================
  // カテゴリタブ切り替え
  document.getElementById('category-tabs')?.addEventListener('click', (e) => {
    const tab = e.target.closest('.category-tab');
    if (!tab) return;

    document.querySelectorAll('.category-tab').forEach(t => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    CardManager.setCategory(tab.dataset.category);
  });

  // Enterキーでの自動追加を無効化（誤操作防止のため、必ず「+追加」ボタンをクリックさせる）
  document.getElementById('card-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault(); // フォーム送信を防ぐだけで、addCard()は呼び出さない
    }
  });

  document.getElementById('btn-add-card')?.addEventListener('click', addCard);

  function addCard() {
    const input = document.getElementById('card-input');
    if (!input) return;
    const card = CardManager.addCard(input.value);
    if (card) {
      input.value = ''; // 入力フィールドを空にする
      input.focus();    // 再度フォーカスを当てる
    }
  }

  document.getElementById('btn-to-story')?.addEventListener('click', () => {
    UIController.transitionTo('story-writing').then(() => {
      CardManager.renderCardChips('story-card-chips');
      CardManager.renderAllStoryInputs(); // 保存済みのストーリーを再描画
    });
  });

  // card-creation ステージに入ったときにカードを再描画
  const cardCreationObserver = createStageObserver('stage-card-creation', () => {
    CardManager.renderAllCards();
  });

  // もう1枚選ぶボタンの処理
  document.getElementById('btn-add-another-story')?.addEventListener('click', () => {
    const chipsLabel = document.querySelector('.story-card-chips-label');
    if (chipsLabel) {
      chipsLabel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // 少し待ってからチップ群に視覚的なフィードバックを与える演出を入れても良い
    }
  });

  // 旧イベントを削除し、次へ進むボタンの挙動のみ更新
  document.getElementById('btn-to-mode-select')?.addEventListener('click', () => {
    // バリデーション：少なくとも1つのストーリーが書かれているか
    const anyStory = StateManager.state.cards.some(c => c.story && c.story.trim());
    if (!anyStory) {
      UIController.showToast('少なくとも1枚のカードについて物語を書いてください', 'error');
      return;
    }
    UIController.transitionTo('mode-select');
  });

  // =========================================================
  // Stage 4: モード選択
  // =========================================================
  document.querySelectorAll('.mode-select-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.mode;
      StateManager.setMode(mode);
      UIController.transitionTo('dice-rolling').then(() => {
        updateRollUI();
      });
    });
  });

  // =========================================================
  // Stage 5: サイコロロール
  // =========================================================
  document.getElementById('btn-roll-dice')?.addEventListener('click', async () => {
    const mode = StateManager.state.mode;
    const rollResult = await DiceEngine.roll(mode);
    if (!rollResult) return;

    const { diceResult, lossCount } = rollResult;

    // 結果表示
    const resultEl = document.getElementById('roll-result');
    if (resultEl) {
      resultEl.innerHTML = `
        <span class="result-num">${diceResult}</span> が出ました！<br>
        <strong>${lossCount}枚</strong> のカードを手放します。
      `;
    }

    // ロール記録（カードIDはカード選択後に更新）
    StateManager.state.rollPhase.currentLossCount = lossCount;
    StateManager.state.rollPhase.lastDiceResult = diceResult;
    StateManager.save();

    // ボタン制御
    const rollBtn = document.getElementById('btn-roll-dice');
    const selectBtn = document.getElementById('btn-select-cards');
    const proceedBtn = document.getElementById('btn-to-reflection');

    if (lossCount > 0 && StateManager.getAliveCards().length > 0) {
      if (rollBtn) rollBtn.style.display = 'none';
      if (selectBtn) selectBtn.style.display = '';
    } else {
      // 残りカードなし
      handleNoCardsLeft();
    }
  });

  document.getElementById('btn-select-cards')?.addEventListener('click', () => {
    UIController.transitionTo('card-selection').then(() => {
      CardManager.renderSelectableCards();
      updateSelectionUI();
    });
  });

  document.getElementById('btn-to-reflection')?.addEventListener('click', () => {
    UIController.transitionTo('reflection').then(() => {
      CardManager.renderRemainingChips();
      CardManager.renderLostChips(); // 失ったカードも描画
    });
  });

  // =========================================================
  // Stage 5b: カード選択（喪失）
  // =========================================================
  document.getElementById('card-grid-selection')?.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (!card) return;

    const cardId = card.dataset.id;
    const required = StateManager.state.rollPhase.currentLossCount;
    const selected = StateManager.state.rollPhase.selectedForLoss;

    if (card.classList.contains('card-selected')) {
      // 選択解除
      card.classList.remove('card-selected');
      card.setAttribute('aria-checked', 'false');
      StateManager.state.rollPhase.selectedForLoss = selected.filter(id => id !== cardId);
    } else {
      if (selected.length >= required) {
        UIController.showToast(`${required}枚まで選択できます`, 'error');
        return;
      }
      card.classList.add('card-selected');
      card.setAttribute('aria-checked', 'true');
      StateManager.state.rollPhase.selectedForLoss = [...selected, cardId];
    }

    StateManager.save();
    updateSelectionUI();
  });

  document.getElementById('btn-confirm-loss')?.addEventListener('click', () => {
    const selectedIds = StateManager.state.rollPhase.selectedForLoss;
    const required = StateManager.state.rollPhase.currentLossCount;

    if (selectedIds.length < required) {
      UIController.showToast(`あと${required - selectedIds.length}枚選んでください`, 'error');
      return;
    }

    // 喪失アニメーション実行
    const rollIndex = StateManager.state.rollPhase.rollCount + 1;

    selectedIds.forEach(id => {
      const el = document.querySelector(`#card-grid-selection [data-id="${id}"]`);
      if (el) {
        el.classList.add('card-lost');
      }
    });

    setTimeout(() => {
      // 状態更新
      StateManager.loseCards(selectedIds, rollIndex);
      StateManager.addRoll({
        rollIndex,
        diceResult: StateManager.state.rollPhase.lastDiceResult || 0,
        lossCount: selectedIds.length,
        lostIds: selectedIds,
        timestamp: Date.now()
      });

      // rollPhase リセット
      StateManager.state.rollPhase.currentLossCount = 0;
      StateManager.state.rollPhase.lastDiceResult = 0;
      StateManager.state.rollPhase.selectionMode = false;
      StateManager.state.rollPhase.selectedForLoss = [];
      StateManager.save();

      // サイコロ画面に戻る
      UIController.transitionTo('dice-rolling').then(() => {
        updateRollUI();
      });
    }, 800);
  });

  // =========================================================
  // Stage 6: 振り返り
  // =========================================================
  document.getElementById('btn-to-ending')?.addEventListener('click', () => {
    const recipient = document.getElementById('recipient-input')?.value || '';
    const message = document.getElementById('message-textarea')?.value || '';
    StateManager.setReflection(recipient, message);
    UIController.transitionTo('ending').then(() => {
      showEndingSummary();
    });
  });

  // =========================================================
  // Stage 7: エンディング
  // =========================================================
  const ENDING_QUOTES = [
    '「失ってはじめて、その価値に気づくことがある。\nでも、気づいた今が、あなたの新しいはじまりだ。」',
    '「大切なものは、いつかなくなる。\nだからこそ、今この瞬間が輝いている。」',
    '「喪失は悲しい。けれど、それはかつて\n深く愛したものの証でもある。」'
  ];

  function showEndingSummary() {
    const quote = ENDING_QUOTES[Math.floor(Math.random() * ENDING_QUOTES.length)];
    const quoteEl = document.getElementById('ending-message');
    if (quoteEl) {
      quoteEl.innerHTML = quote.replace(/\n/g, '<br>');
    }
  }

  document.getElementById('btn-to-complete')?.addEventListener('click', () => {
    UIController.transitionTo('complete');
  });

  // =========================================================
  // Stage 9: 完了
  // =========================================================
  document.getElementById('btn-export')?.addEventListener('click', () => {
    SurveyManager.exportCSV();
    UIController.showToast('データをダウンロードしました', 'success');
  });

  document.getElementById('btn-restart')?.addEventListener('click', () => {
    if (confirm('最初からやり直しますか？データはすべて消えます。')) {
      StateManager.reset();
      location.reload();
    }
  });

  // =========================================================
  // ヘルパー関数
  // =========================================================

  /** サイコロ画面のUI状態を更新 */
  function updateRollUI() {
    const rollCount = StateManager.state.rollPhase.rollCount;
    const aliveCount = StateManager.getAliveCards().length;

    // ロール数表示
    const rollDisplay = document.getElementById('roll-count-display');
    if (rollDisplay) rollDisplay.textContent = `ロール ${rollCount} / 最低${DiceEngine.MIN_ROLLS}回`;

    // 残りカード表示
    const remainingDisplay = document.getElementById('remaining-cards-display');
    if (remainingDisplay) remainingDisplay.textContent = `残りカード: ${aliveCount}枚`;

    // 結果リセット
    const resultEl = document.getElementById('roll-result');
    if (resultEl) resultEl.innerHTML = '';

    // ボタン制御
    const rollBtn = document.getElementById('btn-roll-dice');
    const selectBtn = document.getElementById('btn-select-cards');
    const proceedBtn = document.getElementById('btn-to-reflection');

    if (rollBtn) rollBtn.style.display = '';
    if (rollBtn) rollBtn.disabled = false;
    if (selectBtn) selectBtn.style.display = 'none';

    const canProceed = DiceEngine.canProceedToReflection() && rollCount >= DiceEngine.MIN_ROLLS;
    const forceEnd = DiceEngine.shouldForceEnd();

    if (proceedBtn) {
      proceedBtn.style.display = (canProceed || forceEnd) ? '' : 'none';
    }

    if (forceEnd && rollBtn) {
      rollBtn.style.display = 'none';
      const resultEl2 = document.getElementById('roll-result');
      if (resultEl2) resultEl2.textContent = 'すべてのカードを手放しました...';
    }
  }

  /** カード選択画面のUI状態を更新 */
  function updateSelectionUI() {
    const required = StateManager.state.rollPhase.currentLossCount;
    const selectedCount = StateManager.state.rollPhase.selectedForLoss.length;

    const instruction = document.getElementById('selection-instruction');
    if (instruction) instruction.textContent = `${required}枚のカードを選んでください`;

    const countEl = document.getElementById('selection-count');
    if (countEl) countEl.textContent = `${selectedCount} / ${required}`;

    const confirmBtn = document.getElementById('btn-confirm-loss');
    if (confirmBtn) confirmBtn.disabled = selectedCount < required;
  }

  /** カードがなくなったときの処理 */
  function handleNoCardsLeft() {
    const resultEl = document.getElementById('roll-result');
    if (resultEl) resultEl.textContent = 'すべてのカードを手放しました...';

    const rollBtn = document.getElementById('btn-roll-dice');
    const selectBtn = document.getElementById('btn-select-cards');
    const proceedBtn = document.getElementById('btn-to-reflection');

    if (rollBtn) rollBtn.style.display = 'none';
    if (selectBtn) selectBtn.style.display = 'none';
    if (proceedBtn) proceedBtn.style.display = '';
  }

  /**
   * ステージが表示されたときにコールバックを呼ぶ MutationObserver
   * （card-creation のような、再描画が必要なステージ用）
   */
  function createStageObserver(stageId, callback) {
    const el = document.getElementById(stageId);
    if (!el) return null;

    const observer = new MutationObserver((mutations) => {
      mutations.forEach(m => {
        if (m.attributeName === 'class' && el.classList.contains('active')) {
          callback();
        }
      });
    });

    observer.observe(el, { attributes: true });
    return observer;
  }
});
