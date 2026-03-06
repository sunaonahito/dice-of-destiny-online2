/**
 * surveyManager.js
 * アンケートの表示・回答管理・スコア計算
 */

const SurveyManager = {
  /** アンケートを描画する */
  render(surveyType) {
    const surveyData = surveyType === 'preSurvey' ? PRE_SURVEY : POST_SURVEY;
    const state = StateManager.state[surveyType];
    const allQuestions = this._flattenQuestions(surveyData);
    const total = allQuestions.length;
    const idx = state.currentIndex;

    if (idx >= total) {
      // 全問完了
      this._completeSurvey(surveyType);
      return;
    }

    const q = allQuestions[idx];
    const answerId = `survey-${surveyType === 'preSurvey' ? 'pre' : 'post'}-bar`;
    const countId = `survey-${surveyType === 'preSurvey' ? 'pre' : 'post'}-count`;
    const containerId = `survey-${surveyType === 'preSurvey' ? 'pre' : 'post'}-question`;

    // 進捗バー更新
    const pct = Math.round((idx / total) * 100);
    const bar = document.getElementById(answerId);
    if (bar) bar.style.width = pct + '%';
    const countEl = document.getElementById(countId);
    if (countEl) countEl.textContent = `${idx + 1} / ${total}`;

    // 問題カード描画
    const container = document.getElementById(containerId);
    if (!container) return;

    const savedAnswer = state.answers[q.id];
    container.innerHTML = this._buildQuestionHTML(q, surveyType, savedAnswer);

    // イベント付与
    if (q.type === 'open') {
      const ta = container.querySelector('textarea');
      if (ta) ta.addEventListener('input', () => {
        StateManager.saveSurveyAnswer(surveyType, q.id, ta.value);
      });
    } else {
      container.querySelectorAll('input[type="radio"]').forEach(radio => {
        radio.addEventListener('change', () => {
          StateManager.saveSurveyAnswer(surveyType, q.id, radio.value);
          // 選択済みのスタイル更新
          container.querySelectorAll('.likert-option').forEach(opt => {
            opt.classList.toggle('selected', opt.querySelector('input').checked);
          });
        });
      });
      // 既存の選択状態を反映
      if (savedAnswer !== undefined) {
        container.querySelectorAll('.likert-option').forEach(opt => {
          const radio = opt.querySelector('input');
          if (radio && radio.value === String(savedAnswer)) {
            opt.classList.add('selected');
          }
        });
      }
    }

    // 前へ/次へ ボタンの表示制御
    const prevBtnId = `btn-survey-${surveyType === 'preSurvey' ? 'pre' : 'post'}-prev`;
    const nextBtnId = `btn-survey-${surveyType === 'preSurvey' ? 'pre' : 'post'}-next`;
    const prevBtn = document.getElementById(prevBtnId);
    const nextBtn = document.getElementById(nextBtnId);

    if (prevBtn) prevBtn.disabled = idx === 0;
    if (nextBtn) nextBtn.textContent = idx === total - 1 ? '完了 ✓' : '次へ →';
  },

  /** 「次へ」押下 */
  next(surveyType) {
    const surveyData = surveyType === 'preSurvey' ? PRE_SURVEY : POST_SURVEY;
    const allQuestions = this._flattenQuestions(surveyData);
    const state = StateManager.state[surveyType];
    const idx = state.currentIndex;
    const q = allQuestions[idx];

    // バリデーション
    if (!this._isAnswered(surveyType, q)) {
      UIController.showToast('回答を選択してください', 'error');
      const container = document.getElementById(
        `survey-${surveyType === 'preSurvey' ? 'pre' : 'post'}-question`
      );
      if (container) {
        container.classList.add('shake-error');
        setTimeout(() => container.classList.remove('shake-error'), 600);
      }
      return;
    }

    if (idx + 1 >= allQuestions.length) {
      this._completeSurvey(surveyType);
    } else {
      StateManager.setSurveyIndex(surveyType, idx + 1);
      this.render(surveyType);
    }
  },

  /** 「前へ」押下 */
  prev(surveyType) {
    const state = StateManager.state[surveyType];
    if (state.currentIndex > 0) {
      StateManager.setSurveyIndex(surveyType, state.currentIndex - 1);
      this.render(surveyType);
    }
  },

  /** アンケート完了処理 */
  _completeSurvey(surveyType) {
    StateManager.state[surveyType].completedAt = Date.now();
    StateManager.save();

    // アンケート完了後は、独立した体験として完了画面へ遷移させる
    UIController.transitionTo('complete');
  },

  /** 回答済みかチェック（現在はすべて任意） */
  _isAnswered(surveyType, q) {
    return true; // 全ての質問を任意（回答しなくても次へ進める）にする
  },

  /** 問題HTMLを生成 */
  _buildQuestionHTML(q, surveyType, savedAnswer) {
    const groupLabel = q.groupLabel ? `<div class="question-group-label">${q.groupLabel}</div>` : '';
    const questionText = `<div class="question-text">${q.text}</div>`;

    if (q.type === 'open') {
      const val = savedAnswer || '';
      return `
        ${groupLabel}
        ${questionText}
        <textarea class="open-textarea" rows="4" placeholder="自由に記入してください...">${this._escapeHtml(val)}</textarea>
      `;
    }

    const scaleLabels = q.type === 'likert7'
      ? ['全くそう思わない', 'そう思わない', 'ややそう思わない', 'どちらでもない', 'ややそう思う', 'そう思う', '非常にそう思う']
      : ['全くそう思わない', 'そう思わない', 'どちらでもない', 'そう思う', '非常にそう思う'];

    const options = scaleLabels.map((label, i) => {
      const val = i + 1;
      const checked = savedAnswer !== undefined && Number(savedAnswer) === val ? 'checked' : '';
      const selectedClass = checked ? ' selected' : '';
      return `
        <div class="likert-option${selectedClass}">
          <input type="radio" name="q_${q.id}" id="q_${q.id}_${val}" value="${val}" ${checked}>
          <label for="q_${q.id}_${val}">${label}</label>
        </div>
      `;
    }).join('');

    return `
      ${groupLabel}
      ${questionText}
      <div class="likert-options">${options}</div>
    `;
  },

  /** 全問をフラット配列にする */
  _flattenQuestions(surveyData) {
    const result = [];
    surveyData.groups.forEach(group => {
      group.questions.forEach(q => {
        result.push({ ...q, groupLabel: group.label });
      });
    });
    return result;
  },

  /** CSVエクスポート */
  exportCSV() {
    const state = StateManager.state;
    const rows = [
      ['sessionId', state.sessionId],
      ['startedAt', new Date(state.startedAt).toISOString()],
      ['mode', state.mode || ''],
      ['totalCards', state.cards.length],
      ['lostCards', StateManager.getLostCards().length],
      ['totalRolls', state.rolls.length],
      []
    ];

    Object.entries(state.preSurvey.answers).forEach(([k, v]) => {
      rows.push([`pre_${k}`, v]);
    });
    rows.push([]);
    Object.entries(state.postSurvey.answers).forEach(([k, v]) => {
      rows.push([`post_${k}`, v]);
    });

    const csv = '\uFEFF' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dice_of_destiny_${state.sessionId}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  _escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;',
      '"': '&quot;', "'": '&#039;'
    }[m]));
  }
};
