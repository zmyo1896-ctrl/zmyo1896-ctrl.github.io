(() => {
  'use strict';

  const STORAGE_KEY = 'nexora-classlink-settings-v1';
  const GROUPS = ['Primary 1', 'Primary 2', 'Primary 3'];
  const CARD_STYLES = ['card-blue', 'card-yellow', 'card-mint', 'card-coral'];
  const DEFAULT_SETTINGS = {
    classroomName: 'NEXORA CLASSLINK',
    teacherPassword: '',
    apps: [
      { id: 'scratch', title: 'Scratch', description: 'Make stories, games and animations.', icon: '🐱', kind: 'external', url: 'https://scratch.mit.edu/', groups: [...GROUPS], style: 'card-blue' },
      { id: 'typing', title: 'Type Sprint', description: 'Warm up your fingers and practise typing.', icon: '⌨', kind: 'typing', url: '', groups: [...GROUPS], style: 'card-yellow' },
      { id: 'drawing', title: 'Draw Studio', description: 'Sketch a bright idea with your imagination.', icon: '✏', kind: 'drawing', url: '', groups: [...GROUPS], style: 'card-mint' },
      { id: 'code-org', title: 'Code.org', description: 'Try a friendly coding adventure online.', icon: '🧩', kind: 'external', url: 'https://code.org/', groups: ['Primary 2', 'Primary 3'], style: 'card-coral' }
    ]
  };

  let settings = loadSettings();
  let selectedGroup = localStorage.getItem('nexora-classlink-group') || '';
  let editingAppId = null;
  let typingState = null;
  let drawingState = null;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));

  function clone(value) { return JSON.parse(JSON.stringify(value)); }

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!saved || !Array.isArray(saved.apps)) return clone(DEFAULT_SETTINGS);
      return { ...clone(DEFAULT_SETTINGS), ...saved, apps: saved.apps.map((app, index) => ({ ...DEFAULT_SETTINGS.apps[index % DEFAULT_SETTINGS.apps.length], ...app, groups: Array.isArray(app.groups) ? app.groups : [...GROUPS], style: app.style || CARD_STYLES[index % CARD_STYLES.length] })) };
    } catch (error) {
      return clone(DEFAULT_SETTINGS);
    }
  }

  function saveSettings() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }

  function showToast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.add('hidden'), 2600);
  }

  function openModal(id) { $('#' + id).classList.remove('hidden'); document.body.style.overflow = 'hidden'; }
  function closeModal(id) { $('#' + id).classList.add('hidden'); document.body.style.overflow = ''; if (id === 'activity-modal') { typingState = null; drawingState = null; } }

  function renderShell() {
    $('#classroom-name').textContent = settings.classroomName;
    document.title = settings.classroomName;
    $$('.group-pill').forEach((button) => button.classList.toggle('active', button.dataset.group === selectedGroup));
    const activeGroup = $('#active-group');
    activeGroup.innerHTML = selectedGroup ? `<span class="status-dot"></span><span>${escapeHtml(selectedGroup)} activities</span>` : '<span class="status-dot"></span><span>Choose a class above</span>';

    const visibleApps = settings.apps.filter((app) => !selectedGroup || app.groups.includes(selectedGroup));
    $('#app-grid').innerHTML = visibleApps.map((app, index) => `
      <button class="app-card ${escapeHtml(app.style || CARD_STYLES[index % CARD_STYLES.length])}" data-app-id="${escapeHtml(app.id)}" type="button">
        <span class="card-arrow">↗</span><span class="card-kicker">Activity ${String(index + 1).padStart(2, '0')}</span>
        <span class="card-icon" aria-hidden="true">${escapeHtml(app.icon || '✦')}</span><h3>${escapeHtml(app.title)}</h3><p>${escapeHtml(app.description)}</p>
      </button>`).join('');
    $('#empty-state').classList.toggle('hidden', visibleApps.length > 0);
  }

  function focusFirst(root) { const first = root.querySelector('button, input, select'); if (first) first.focus(); }

  function openActivity(app) {
    if (app.kind === 'external') {
      if (!app.url) return showToast('This link is not configured yet.');
      const newTab = window.open(app.url, '_blank', 'noopener,noreferrer');
      if (!newTab) window.location.assign(app.url);
      return;
    }
    if (app.kind === 'typing') renderTypingActivity();
    else if (app.kind === 'drawing') renderDrawingActivity();
    else showToast('This activity is not configured yet.');
    openModal('activity-modal');
  }

  function renderTypingActivity() {
    const words = ['keyboard', 'rainbow', 'computer', 'creative', 'explorer', 'sunshine', 'learning', 'pencil', 'journey', 'friendly'];
    typingState = { words, index: 0, score: 0, attempts: 0, started: Date.now() };
    $('#activity-content').innerHTML = `<div class="activity-header"><span class="large-icon">⌨</span><div><h2 id="activity-title">Type Sprint</h2><p>Type the word you see. Speed is fun, but accuracy comes first.</p></div></div><div class="activity-body"><div class="typing-stats"><div class="stat-box"><strong id="typing-score">0</strong><small>correct</small></div><div class="stat-box"><strong id="typing-progress">1/10</strong><small>word</small></div><div class="stat-box"><strong id="typing-accuracy">—</strong><small>accuracy</small></div></div><div class="typing-word" id="typing-word"></div><input class="typing-input" id="typing-input" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Type the displayed word"><div class="activity-actions"><button class="primary-action" id="typing-check" type="button">Check word</button><button class="secondary-action" id="typing-skip" type="button">Skip</button></div></div>`;
    $('#typing-word').textContent = typingState.words[0];
    $('#typing-input').addEventListener('keydown', (event) => { if (event.key === 'Enter') checkTypingWord(); });
    $('#typing-check').addEventListener('click', checkTypingWord);
    $('#typing-skip').addEventListener('click', () => nextTypingWord(false));
    focusFirst($('#activity-content'));
  }

  function checkTypingWord() {
    if (!typingState) return;
    typingState.attempts += 1;
    const input = $('#typing-input').value.trim().toLowerCase();
    const correct = input === typingState.words[typingState.index];
    if (correct) typingState.score += 1;
    nextTypingWord(correct);
  }

  function nextTypingWord(wasCorrect) {
    if (!typingState) return;
    if (typingState.index >= typingState.words.length - 1) {
      $('#typing-word').textContent = wasCorrect ? 'Great job!' : 'Nice try!';
      $('#typing-input').value = '';
      $('#typing-input').disabled = true;
      $('#typing-check').disabled = true;
      $('#typing-skip').textContent = 'Play again';
      $('#typing-skip').onclick = renderTypingActivity;
      updateTypingStats(true);
      return;
    }
    typingState.index += 1;
    $('#typing-word').textContent = typingState.words[typingState.index];
    $('#typing-input').value = '';
    updateTypingStats();
    $('#typing-input').focus();
  }

  function updateTypingStats(finished = false) {
    $('#typing-score').textContent = typingState.score;
    $('#typing-progress').textContent = finished ? 'Done!' : `${typingState.index + 1}/${typingState.words.length}`;
    $('#typing-accuracy').textContent = typingState.attempts ? `${Math.round((typingState.score / typingState.attempts) * 100)}%` : '—';
  }

  function renderDrawingActivity() {
    $('#activity-content').innerHTML = `<div class="activity-header"><span class="large-icon">✏</span><div><h2 id="activity-title">Draw Studio</h2><p>Use your finger, trackpad or mouse to make something wonderful.</p></div></div><div class="activity-body"><div class="canvas-wrap"><canvas class="drawing-canvas" id="drawing-canvas" width="900" height="520" aria-label="Drawing canvas"></canvas></div><div class="draw-tools"><button class="color-choice active" data-color="#172844" style="background:#172844" aria-label="Navy pen" type="button"></button><button class="color-choice" data-color="#5a70f5" style="background:#5a70f5" aria-label="Blue pen" type="button"></button><button class="color-choice" data-color="#ff7f66" style="background:#ff7f66" aria-label="Coral pen" type="button"></button><button class="color-choice" data-color="#e7af1e" style="background:#e7af1e" aria-label="Yellow pen" type="button"></button><span class="size-label">Brush <input class="draw-size" id="draw-size" type="range" min="2" max="28" value="7" aria-label="Brush size"></span><button class="secondary-action" id="draw-clear" type="button">Clear</button></div></div>`;
    const canvas = $('#drawing-canvas');
    const context = canvas.getContext('2d');
    context.fillStyle = '#ffffff'; context.fillRect(0, 0, canvas.width, canvas.height);
    drawingState = { canvas, context, color: '#172844', size: 7, drawing: false };
    canvas.addEventListener('pointerdown', startDrawing); canvas.addEventListener('pointermove', draw); window.addEventListener('pointerup', stopDrawing, { once: false });
    $$('.color-choice').forEach((button) => button.addEventListener('click', () => { $$('.color-choice').forEach((item) => item.classList.remove('active')); button.classList.add('active'); drawingState.color = button.dataset.color; }));
    $('#draw-size').addEventListener('input', (event) => { drawingState.size = Number(event.target.value); });
    $('#draw-clear').addEventListener('click', () => { context.fillStyle = '#ffffff'; context.fillRect(0, 0, canvas.width, canvas.height); });
    focusFirst($('#activity-content'));
  }

  function canvasPoint(event) { const rect = drawingState.canvas.getBoundingClientRect(); return { x: (event.clientX - rect.left) * (drawingState.canvas.width / rect.width), y: (event.clientY - rect.top) * (drawingState.canvas.height / rect.height) }; }
  function startDrawing(event) { if (!drawingState) return; drawingState.drawing = true; drawingState.context.beginPath(); const point = canvasPoint(event); drawingState.context.moveTo(point.x, point.y); drawingState.canvas.setPointerCapture(event.pointerId); }
  function draw(event) { if (!drawingState || !drawingState.drawing) return; const point = canvasPoint(event); const ctx = drawingState.context; ctx.lineTo(point.x, point.y); ctx.strokeStyle = drawingState.color; ctx.lineWidth = drawingState.size; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  function stopDrawing() { if (drawingState) drawingState.drawing = false; }

  function renderTeacherLogin() {
    if (!settings.teacherPassword) {
      renderTeacherSetup();
      return;
    }
    $('#teacher-content').innerHTML = `<div class="teacher-title"><p class="eyebrow">For grown-ups</p><h2 id="teacher-title">Teacher panel</h2><p>Manage the activities your learners see on this device.</p></div><form class="login-card" id="teacher-login-form"><label for="teacher-password">Teacher password</label><input class="text-input" id="teacher-password" type="password" autocomplete="current-password" placeholder="Enter password" required><p class="form-error" id="login-error"></p><button class="primary-action" type="submit">Open panel</button><p class="panel-note"><strong>Local setup:</strong> This password is stored only in this browser and is not secure authentication.</p></form>`;
    $('#teacher-login-form').addEventListener('submit', (event) => { event.preventDefault(); if ($('#teacher-password').value === settings.teacherPassword) renderTeacherPanel(); else $('#login-error').textContent = 'That password did not match. Please try again.'; });
    focusFirst($('#teacher-content'));
  }

  function renderTeacherSetup() {
    $('#teacher-content').innerHTML = `<div class="teacher-title"><p class="eyebrow">First-time setup</p><h2 id="teacher-title">Create teacher password</h2><p>Set a local password before opening classroom settings.</p></div><form class="login-card" id="teacher-setup-form"><label for="setup-password">Create password</label><input class="text-input" id="setup-password" type="password" autocomplete="new-password" minlength="4" required placeholder="At least 4 characters"><label for="setup-password-confirm">Confirm password</label><input class="text-input" id="setup-password-confirm" type="password" autocomplete="new-password" minlength="4" required placeholder="Type it again"><p class="form-error" id="setup-error"></p><button class="primary-action" type="submit">Save local password</button><p class="panel-note"><strong>Privacy note:</strong> This is a basic browser-local gate, not secure authentication. Do not use a sensitive password or store sensitive information here.</p></form>`;
    $('#teacher-setup-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const password = $('#setup-password').value;
      const confirmation = $('#setup-password-confirm').value;
      if (password.length < 4) return $('#setup-error').textContent = 'Use at least 4 characters.';
      if (password !== confirmation) return $('#setup-error').textContent = 'The passwords do not match.';
      settings.teacherPassword = password;
      saveSettings();
      renderTeacherPanel();
      showToast('Local teacher password saved.');
    });
    focusFirst($('#teacher-content'));
  }

  function renderTeacherPanel() {
    $('#teacher-content').innerHTML = `<div class="panel-toolbar"><div><p class="eyebrow">Local settings</p><h2 id="teacher-title">Teacher panel</h2><p>Changes are saved only in this browser.</p></div><button class="secondary-action" id="teacher-logout" type="button">Lock panel</button></div><div class="settings-layout"><div class="settings-card"><h3>Classroom settings</h3><div class="field"><label for="classroom-input">Classroom name</label><input class="text-input" id="classroom-input" value="${escapeHtml(settings.classroomName)}" maxlength="40"></div><div class="field"><label for="new-password">Change teacher password</label><input class="text-input" id="new-password" type="password" placeholder="Leave blank to keep current" minlength="4"></div><button class="primary-action" id="save-settings" type="button">Save settings</button><p class="panel-note"><strong>Privacy note:</strong> This is a local MVP password, not a secure account system. Do not use it for sensitive information.</p></div><div class="settings-card"><h3>Activities</h3><div class="apps-list" id="admin-apps-list"></div><form class="add-app-form" id="app-form"><h3 id="app-form-title">Add an activity</h3><div class="form-grid"><div class="field"><label for="app-title">Name</label><input class="text-input" id="app-title" required maxlength="32" placeholder="e.g. Typing Club"></div><div class="field"><label for="app-icon">Icon</label><input class="text-input" id="app-icon" maxlength="4" placeholder="★"></div><div class="field full"><label for="app-description">Short description</label><input class="text-input" id="app-description" required maxlength="70" placeholder="What will learners do?"></div><div class="field"><label for="app-kind">Activity type</label><select class="select-input" id="app-kind"><option value="external">External website</option><option value="typing">Built-in typing</option><option value="drawing">Built-in drawing</option></select></div><div class="field"><label for="app-url">Website URL</label><input class="text-input" id="app-url" type="url" placeholder="https://example.com"></div><div class="field full"><label>Show for groups</label><div class="group-checks">${GROUPS.map((group) => `<label class="group-check"><input type="checkbox" name="app-group" value="${group}" checked> ${group}</label>`).join('')}</div></div></div><div class="form-footer"><button class="secondary-action hidden" id="cancel-edit" type="button">Cancel edit</button><button class="primary-action" id="save-app" type="submit">Add activity</button></div></form></div></div>`;
    renderAdminApps();
    $('#teacher-logout').addEventListener('click', renderTeacherLogin);
    $('#save-settings').addEventListener('click', saveTeacherSettings);
    $('#app-form').addEventListener('submit', saveAppFromForm);
    $('#cancel-edit').addEventListener('click', resetAppForm);
    $('#app-kind').addEventListener('change', updateUrlState);
    updateUrlState();
    focusFirst($('#teacher-content'));
  }

  function saveTeacherSettings() {
    const classroomName = $('#classroom-input').value.trim() || 'NEXORA CLASSLINK';
    const newPassword = $('#new-password').value;
    settings.classroomName = classroomName;
    if (newPassword) settings.teacherPassword = newPassword;
    saveSettings(); renderShell(); showToast('Classroom settings saved.');
  }

  function renderAdminApps() {
    $('#admin-apps-list').innerHTML = settings.apps.length ? settings.apps.map((app) => `<div class="admin-app"><span class="admin-app-icon">${escapeHtml(app.icon || '✦')}</span><div class="admin-app-info"><strong>${escapeHtml(app.title)}</strong><small>${app.kind === 'external' ? escapeHtml(app.url || 'No URL') : `Built-in ${escapeHtml(app.kind)} · ${escapeHtml(app.groups.join(', '))}`}</small></div><div class="admin-actions"><button class="icon-action" data-edit-app="${escapeHtml(app.id)}" type="button" aria-label="Edit ${escapeHtml(app.title)}">✎</button><button class="icon-action delete" data-delete-app="${escapeHtml(app.id)}" type="button" aria-label="Remove ${escapeHtml(app.title)}">×</button></div></div>`).join('') : '<p class="panel-note">No activities configured.</p>';
    $$('[data-edit-app]').forEach((button) => button.addEventListener('click', () => editApp(button.dataset.editApp)));
    $$('[data-delete-app]').forEach((button) => button.addEventListener('click', () => deleteApp(button.dataset.deleteApp)));
  }

  function updateUrlState() { const isExternal = $('#app-kind').value === 'external'; $('#app-url').disabled = !isExternal; $('#app-url').required = isExternal; }

  function editApp(id) {
    const app = settings.apps.find((item) => item.id === id); if (!app) return;
    editingAppId = id; $('#app-form-title').textContent = 'Edit an activity'; $('#save-app').textContent = 'Save changes'; $('#cancel-edit').classList.remove('hidden');
    $('#app-title').value = app.title; $('#app-icon').value = app.icon; $('#app-description').value = app.description; $('#app-kind').value = app.kind; $('#app-url').value = app.url || '';
    $$('input[name="app-group"]').forEach((input) => { input.checked = app.groups.includes(input.value); }); updateUrlState(); $('#app-title').focus();
  }

  function resetAppForm() { editingAppId = null; $('#app-form').reset(); $('#app-form-title').textContent = 'Add an activity'; $('#save-app').textContent = 'Add activity'; $('#cancel-edit').classList.add('hidden'); updateUrlState(); }

  function saveAppFromForm(event) {
    event.preventDefault();
    const title = $('#app-title').value.trim(); const kind = $('#app-kind').value; const groups = $$('input[name="app-group"]:checked').map((input) => input.value);
    if (!groups.length) return showToast('Choose at least one class group.');
    const data = { title, icon: $('#app-icon').value.trim() || '✦', description: $('#app-description').value.trim(), kind, url: kind === 'external' ? $('#app-url').value.trim() : '', groups, style: editingAppId ? settings.apps.find((app) => app.id === editingAppId)?.style || 'card-blue' : CARD_STYLES[settings.apps.length % CARD_STYLES.length] };
    if (editingAppId) { const index = settings.apps.findIndex((app) => app.id === editingAppId); settings.apps[index] = { ...settings.apps[index], ...data }; showToast('Activity updated.'); } else { settings.apps.push({ ...data, id: `app-${Date.now()}` }); showToast('Activity added.'); }
    saveSettings(); renderShell(); renderAdminPanelKeepingScroll();
  }

  function renderAdminPanelKeepingScroll() { const scrollTop = $('#teacher-modal .modal').scrollTop; renderTeacherPanel(); $('#teacher-modal .modal').scrollTop = scrollTop; }

  function deleteApp(id) {
    const app = settings.apps.find((item) => item.id === id); if (!app) return;
    if (!window.confirm(`Remove “${app.title}” from the portal?`)) return;
    settings.apps = settings.apps.filter((item) => item.id !== id); saveSettings(); renderShell(); renderAdminPanelKeepingScroll(); showToast('Activity removed.');
  }

  $$('.group-pill').forEach((button) => button.addEventListener('click', () => { selectedGroup = button.dataset.group; localStorage.setItem('nexora-classlink-group', selectedGroup); renderShell(); $('#apps-title').scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  $('#app-grid').addEventListener('click', (event) => { const card = event.target.closest('[data-app-id]'); if (card) { const app = settings.apps.find((item) => item.id === card.dataset.appId); if (app) openActivity(app); } });
  $('#teacher-open').addEventListener('click', () => { renderTeacherLogin(); openModal('teacher-modal'); });
  $$('[data-close-modal]').forEach((button) => button.addEventListener('click', () => closeModal(button.dataset.closeModal)));
  $$('.modal-backdrop').forEach((backdrop) => backdrop.addEventListener('click', (event) => { if (event.target === backdrop) closeModal(backdrop.id); }));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') { $$('.modal-backdrop:not(.hidden)').forEach((modal) => closeModal(modal.id)); } });
  renderShell();
})();
