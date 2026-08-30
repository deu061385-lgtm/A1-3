document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('routineForm');
  const resultArea = document.getElementById('resultArea');
  const submitBtn = document.getElementById('submitBtn');

  // 부위 칩 선택 토글
  document.querySelectorAll('#partChips .chip').forEach(function (chip) {
    const input = chip.querySelector('input');
    chip.addEventListener('click', function (e) {
      // label이 checkbox를 감싸고 있어 기본 토글이 이미 일어나므로 상태만 동기화
      setTimeout(function () {
        chip.classList.toggle('selected', input.checked);
      }, 0);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    resultArea.innerHTML = '';

    const goal = document.getElementById('goal').value;
    const duration = document.getElementById('duration').value;
    const place = document.getElementById('place').value;
    const parts = Array.from(document.querySelectorAll('#partChips input:checked')).map(function (i) { return i.value; });
    const part = parts.length ? parts.join(', ') : '전신';

    // 1) 빈 입력(필수값 누락) 처리
    if (!goal || !duration || !place) {
      showStatus('error', '운동 목적과 시간을 선택해주세요');
      return;
    }

    fetchRoutine({ goal: goal, duration: duration, place: place, part: part });
  });

  function fetchRoutine(payload) {
    submitBtn.disabled = true;
    submitBtn.textContent = '루틴 생성 중...';
    showStatus('loading', '루틴 생성 중입니다... 최대 20초 정도 걸릴 수 있어요');

    // 지연/타임아웃 처리를 위한 AbortController (20초)
    const controller = new AbortController();
    const timeoutId = setTimeout(function () { controller.abort(); }, 20000);

    fetch('/api/routine', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    })
      .then(function (res) {
        clearTimeout(timeoutId);
        if (!res.ok) {
          // 2) API 오류(4xx/5xx) 처리
          return res.json().catch(function () { return {}; }).then(function (body) {
            throw new Error(body.message || '잠시 후 다시 시도해주세요');
          });
        }
        return res.json();
      })
      .then(function (data) {
        renderRoutine(data);
      })
      .catch(function (err) {
        clearTimeout(timeoutId);
        if (err.name === 'AbortError') {
          // 3) 지연/타임아웃 처리
          showStatus('error', '응답이 지연되고 있습니다. 잠시 후 다시 시도해주세요');
        } else {
          showStatus('error', err.message || '잠시 후 다시 시도해주세요');
        }
      })
      .finally(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = '루틴 생성하기';
      });
  }

  function showStatus(type, message) {
    resultArea.innerHTML = '<div class="status-msg ' + type + '">' + escapeHtml(message) + '</div>';
  }

  function renderRoutine(data) {
    if (!data || !Array.isArray(data.exercises) || data.exercises.length === 0) {
      showStatus('error', '루틴 생성에 실패했습니다. 다시 시도해주세요');
      return;
    }

    let html = '<div class="routine-card">';
    html += '<p class="summary">' + escapeHtml(data.summary || '오늘의 추천 루틴') + '</p>';
    data.exercises.forEach(function (ex) {
      html += '<div class="exercise-row">';
      html += '<div><span class="ex-name">' + escapeHtml(ex.name || '') + '</span>';
      if (ex.tip) html += '<span class="ex-tip">' + escapeHtml(ex.tip) + '</span>';
      html += '</div>';
      html += '<span class="ex-sets">' + escapeHtml(ex.sets || '') + '</span>';
      html += '</div>';
    });
    html += '</div>';
    resultArea.innerHTML = html;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = String(str);
    return div.innerHTML;
  }
});
