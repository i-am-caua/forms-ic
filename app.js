/* Lógica do instrumento: tela inicial, questionário, atividades com chat isolado por tarefa e modo desenvolvedor */
(function (global) {
  "use strict";

  var DATA = global.IC_DATA;
  if (!DATA) return;

  var STEP_COUNT_FOR_PROGRESS = 4; // Etapas 1..4 (3 blocos + atividades)

  function createEmptyAreaState(areaId) {
    return {
      areaId: areaId,
      selectedCourse: "",
      rcleAccepted: false,
      answers: {},
      taskAnswers: { t1: "", t2: "", t3: "", t4: "" },
      taskTimeSeconds: { t1: 0, t2: 0, t3: 0, t4: 0 },
      interactions: []
    };
  }

  function createInitialState() {
    var params = new URLSearchParams(global.location.search);
    return {
      devMode: params.get("dev") === "1",
      activeAreaId: null,
      selectedCourse: "",
      termsRead: false,
      welcomeConsentChecked: false,
      currentStep: 0, // 0 = início, 1..3 = blocos, 4 = atividades, 5 = conclusão
      activeTaskId: "t1",
      mobileChatOpen: false,
      sessionStartedAt: new Date().toISOString(),
      globalElapsedSeconds: 0,
      stepTimeSeconds: [0, 0, 0, 0, 0], // passos 0..4
      timerRunning: true,
      areas: {
        agrarias: createEmptyAreaState("agrarias"),
        exatas: createEmptyAreaState("exatas"),
        gestao: createEmptyAreaState("gestao"),
        professores: createEmptyAreaState("professores")
      }
    };
  }

  var state = createInitialState();

  /* Referências DOM */
  var els = {
    topProgress: document.getElementById("top-progress"),
    progressFill: document.getElementById("progress-fill"),

    devBar: document.getElementById("dev-bar"),
    devStepList: document.getElementById("dev-step-list"),
    timerDisplay: document.getElementById("timer-display"),
    promptCountDisplay: document.getElementById("prompt-count-display"),
    openTelemetryBtn: document.getElementById("open-telemetry-btn"),
    closeDevBtn: document.getElementById("close-dev-btn"),
    areaButtons: Array.prototype.slice.call(document.querySelectorAll("[data-area-btn]")),

    welcomeView: document.getElementById("welcome-view"),
    welcomeHeading: document.getElementById("welcome-heading"),
    welcomeCourseSelect: document.getElementById("welcome-course-select"),
    welcomeAreaPreview: document.getElementById("welcome-area-preview"),
    welcomeAreaName: document.getElementById("welcome-area-name"),
    welcomeCourseError: document.getElementById("welcome-course-error"),
    consentBoxWrap: document.getElementById("consent-box-wrap"),
    consentTermsBox: document.getElementById("consent-terms-box"),
    consentReadStatus: document.getElementById("consent-read-status"),
    rcleConsentLabel: document.getElementById("rcle-consent-label"),
    rcleConsent: document.getElementById("rcle-consent"),
    welcomeConsentHint: document.getElementById("welcome-consent-hint"),
    welcomeConsentError: document.getElementById("welcome-consent-error"),
    welcomeReadyHint: document.getElementById("welcome-ready-hint"),
    startSurveyBtn: document.getElementById("start-survey-btn"),

    questionnaireView: document.getElementById("questionnaire-view"),
    qAreaLabel: document.getElementById("q-area-label"),
    qStageCounter: document.getElementById("q-stage-counter"),
    blockHeading: document.getElementById("block-heading"),
    blockSubtitle: document.getElementById("block-subtitle"),
    questionsContainer: document.getElementById("questions-container"),
    prevStepBtn: document.getElementById("prev-step-btn"),
    nextStepBtn: document.getElementById("next-step-btn"),
    nextStepLabel: document.getElementById("next-step-label"),

    tasksView: document.getElementById("tasks-view"),
    tasksHeader: document.getElementById("tasks-header"),
    tasksColumn: document.getElementById("tasks-column"),
    tasksAreaLabel: document.getElementById("tasks-area-label"),
    taskTimerBadge: document.getElementById("task-timer-badge"),
    taskPromptsBadge: document.getElementById("task-prompts-badge"),
    taskTabs: document.getElementById("task-tabs"),
    taskCodeLabel: document.getElementById("task-code-label"),
    taskDifficultyPill: document.getElementById("task-difficulty-pill"),
    taskCardTitle: document.getElementById("task-card-title"),
    taskCardContext: document.getElementById("task-card-context"),
    taskCardStatement: document.getElementById("task-card-statement"),
    taskCriteriaList: document.getElementById("task-criteria-list"),
    taskAnswerInput: document.getElementById("task-answer-input"),
    answerSaveStatus: document.getElementById("answer-save-status"),
    answerWordCount: document.getElementById("answer-word-count"),
    prevTaskBtn: document.getElementById("prev-task-btn"),
    prevTaskLabel: document.getElementById("prev-task-label"),
    nextTaskBtn: document.getElementById("next-task-btn"),
    nextTaskLabel: document.getElementById("next-task-label"),

    aiChatPanel: document.getElementById("ai-chat-panel"),
    closeChatBtn: document.getElementById("close-chat-btn"),
    chatBackdrop: document.getElementById("chat-backdrop"),
    mobileChatBtn: document.getElementById("mobile-chat-btn"),
    inlineMobileChatBtn: document.getElementById("inline-mobile-chat-btn"),
    chatTaskSubtitle: document.getElementById("chat-task-subtitle"),
    chatMessages: document.getElementById("chat-messages"),
    chatSuggestions: document.getElementById("chat-suggestions"),
    chatForm: document.getElementById("chat-form"),
    chatInput: document.getElementById("chat-input"),
    chatSendBtn: document.getElementById("chat-send-btn"),

    summaryView: document.getElementById("summary-view"),
    completionHeading: document.getElementById("completion-heading"),
    restartSessionBtn: document.getElementById("restart-session-btn"),
    summaryAreaContext: document.getElementById("summary-area-context"),
    summaryAreaBadge: document.getElementById("summary-area-badge"),
    summaryKpis: document.getElementById("summary-kpis"),
    summaryTasksTbody: document.getElementById("summary-tasks-tbody"),
    summaryInteractionsList: document.getElementById("summary-interactions-list"),
    backToTasksBtn: document.getElementById("back-to-tasks-btn"),
    copyJsonBtn: document.getElementById("copy-json-btn"),
    downloadJsonBtn: document.getElementById("download-json-btn"),
    summaryCopyFeedback: document.getElementById("summary-copy-feedback"),

    appFooter: document.getElementById("app-footer"),
    toggleDevBtn: document.getElementById("toggle-dev-btn"),
    toggleDevLabel: document.getElementById("toggle-dev-label"),

    telemetryDialog: document.getElementById("telemetry-dialog"),
    closeTelemetryBtn: document.getElementById("close-telemetry-btn"),
    dialogMetrics: document.getElementById("dialog-metrics"),
    dialogCopyJsonBtn: document.getElementById("dialog-copy-json-btn"),
    dialogDownloadJsonBtn: document.getElementById("dialog-download-json-btn"),
    telemetryJsonPreview: document.getElementById("telemetry-json-preview")
  };

  function refreshIcons() {
    if (global.lucide && typeof global.lucide.createIcons === "function") {
      global.lucide.createIcons();
    }
  }

  function getEffectiveAreaId() {
    return state.activeAreaId || "agrarias";
  }

  function getActiveAreaState() {
    return state.areas[getEffectiveAreaId()];
  }

  function formatDuration(totalSeconds) {
    var mins = Math.floor(totalSeconds / 60);
    var secs = totalSeconds % 60;
    var mm = mins < 10 ? "0" + mins : String(mins);
    var ss = secs < 10 ? "0" + secs : String(secs);
    return mm + ":" + ss;
  }

  function countWords(text) {
    var cleaned = (text || "").trim();
    if (!cleaned) return 0;
    return cleaned.split(/\s+/).length;
  }

  function getTaskCountMap(areaState) {
    var counts = { t1: 0, t2: 0, t3: 0, t4: 0 };
    for (var i = 0; i < areaState.interactions.length; i++) {
      var id = areaState.interactions[i].taskId;
      counts[id] = (counts[id] || 0) + 1;
    }
    return counts;
  }

  function getContextLabel(area) {
    if (state.selectedCourse) {
      return state.selectedCourse + " · " + area.name;
    }
    return area.name;
  }

  /* ==========================================================================
     Coleta discreta de tempo (sempre ativa, visível apenas no modo dev)
     ========================================================================== */

  var lastTickMs = Date.now();
  setInterval(function () {
    var now = Date.now();
    var delta = Math.max(1, Math.round((now - lastTickMs) / 1000));
    lastTickMs = now;

    if (!state.timerRunning) return;

    state.globalElapsedSeconds += delta;
    if (state.currentStep >= 0 && state.currentStep < state.stepTimeSeconds.length) {
      state.stepTimeSeconds[state.currentStep] += delta;
    }
    if (state.currentStep === 4) {
      var areaState = getActiveAreaState();
      areaState.taskTimeSeconds[state.activeTaskId] = (areaState.taskTimeSeconds[state.activeTaskId] || 0) + delta;
    }

    updateDevTelemetryUI();
  }, 1000);

  function updateDevTelemetryUI() {
    els.timerDisplay.textContent = formatDuration(state.globalElapsedSeconds);
    var areaState = getActiveAreaState();
    var total = areaState.interactions.length;
    var byTask = getTaskCountMap(areaState);
    var currentCount = byTask[state.activeTaskId] || 0;
    var taskSecs = areaState.taskTimeSeconds[state.activeTaskId] || 0;

    els.promptCountDisplay.textContent = String(total);
    els.taskTimerBadge.textContent = formatDuration(taskSecs) + " na atividade";
    els.taskPromptsBadge.textContent = currentCount + (currentCount === 1 ? " prompt" : " prompts");

    if (state.devMode && state.currentStep === 4) {
      var tabDevs = els.taskTabs.querySelectorAll("[data-tab-dev]");
      tabDevs.forEach(function (node) {
        var tid = node.dataset.tabDev;
        var q = byTask[tid] || 0;
        var s = areaState.taskTimeSeconds[tid] || 0;
        node.textContent = q + " msgs · " + formatDuration(s);
      });
    }
  }

  /* ==========================================================================
     Modo Desenvolvedor
     ========================================================================== */

  function setDevMode(enabled) {
    state.devMode = Boolean(enabled);
    document.documentElement.dataset.dev = state.devMode ? "true" : "false";
    els.toggleDevBtn.setAttribute("aria-pressed", state.devMode ? "true" : "false");
    els.toggleDevLabel.textContent = state.devMode ? "Sair do modo desenvolvedor" : "Modo desenvolvedor";

    if (state.devMode && !state.activeAreaId) {
      setArea("agrarias", { skipRender: true });
    }

    renderDevStepNav();
    renderCurrentView();
    updateWelcomeSubmitState();
    updateDevTelemetryUI();
    refreshIcons();
  }

  function renderDevStepNav() {
    var steps = [
      { idx: 0, label: "Início" },
      { idx: 1, label: "1. Perfil" },
      { idx: 2, label: "2. Letramento" },
      { idx: 3, label: "3. Percepções" },
      { idx: 4, label: "4. Atividades" },
      { idx: 5, label: "5. Coleta" }
    ];
    els.devStepList.innerHTML = "";
    steps.forEach(function (s) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dev-step-btn";
      btn.textContent = s.label;
      if (state.currentStep === s.idx) {
        btn.setAttribute("aria-current", "step");
      }
      btn.addEventListener("click", function () {
        if (!state.activeAreaId) setArea("agrarias", { skipRender: true });
        goToStep(s.idx);
      });
      els.devStepList.appendChild(btn);
    });
  }

  /* ==========================================================================
     Área e Curso (Tema visual derivado da seleção)
     ========================================================================== */

  function populateCourseSelect() {
    var groups = DATA.getAllCoursesGrouped();
    while (els.welcomeCourseSelect.options.length > 1) {
      els.welcomeCourseSelect.remove(1);
    }
    var existingGroups = els.welcomeCourseSelect.querySelectorAll("optgroup");
    existingGroups.forEach(function (g) { g.remove(); });

    groups.forEach(function (group) {
      var optgroup = document.createElement("optgroup");
      optgroup.label = group.areaName;
      group.courses.forEach(function (courseName) {
        var opt = document.createElement("option");
        opt.value = group.areaId + "::" + courseName;
        opt.textContent = courseName;
        optgroup.appendChild(opt);
      });
      els.welcomeCourseSelect.appendChild(optgroup);
    });
  }

  function setArea(areaId, options) {
    if (!state.areas[areaId]) return;
    state.activeAreaId = areaId;

    var area = DATA.getAreaById(areaId);
    document.documentElement.dataset.area = areaId;
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", area.accent);

    if (state.welcomeConsentChecked) {
      state.areas[areaId].rcleAccepted = true;
    }

    els.areaButtons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.dataset.areaBtn === areaId ? "true" : "false");
    });

    els.welcomeAreaName.textContent = "Área: " + area.name;
    els.welcomeAreaPreview.hidden = false;

    if (!options || !options.skipRender) {
      renderCurrentView();
    }
    updateDevTelemetryUI();
  }

  function clearAreaTheme() {
    state.activeAreaId = null;
    document.documentElement.removeAttribute("data-area");
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", "#1f1b16");
    els.welcomeAreaPreview.hidden = true;
    els.areaButtons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", "false");
    });
  }

  /* ==========================================================================
     Navegação por Etapas (0 = Início, 1..3 = Questionário, 4 = Tarefas, 5 = Fim)
     ========================================================================== */

  function updateTopProgress() {
    var inProgressStages = state.currentStep >= 1 && state.currentStep <= 4;
    els.topProgress.hidden = !inProgressStages;
    if (inProgressStages) {
      var ratio = state.currentStep / STEP_COUNT_FOR_PROGRESS;
      els.progressFill.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    } else {
      els.progressFill.style.transform = "scaleX(0)";
    }
  }

  function goToStep(stepIndex) {
    if (state.mobileChatOpen) closeMobileChat();
    if (stepIndex >= 1 && !state.activeAreaId) {
      setArea("agrarias", { skipRender: true });
    }
    state.currentStep = stepIndex;
    state.timerRunning = stepIndex !== 5;
    renderCurrentView();

    var targetHeading = stepIndex === 0
      ? els.welcomeHeading
      : stepIndex <= 3
        ? els.blockHeading
        : stepIndex === 4
          ? els.taskCardTitle
          : els.completionHeading;

    if (targetHeading) {
      targetHeading.focus({ preventScroll: true });
    }
    global.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderCurrentView() {
    updateTopProgress();
    if (state.devMode) renderDevStepNav();

    var isWelcome = state.currentStep === 0;
    var isQuestionnaire = state.currentStep >= 1 && state.currentStep <= 3;
    var isTasks = state.currentStep === 4;
    var isSummary = state.currentStep === 5;

    els.welcomeView.hidden = !isWelcome;
    els.questionnaireView.hidden = !isQuestionnaire;
    els.tasksView.hidden = !isTasks;
    els.summaryView.hidden = !isSummary;
    els.mobileChatBtn.hidden = !isTasks;

    if (isWelcome) {
      renderWelcomeView();
    } else if (isQuestionnaire) {
      renderQuestionnaireBlock(state.currentStep - 1);
    } else if (isTasks) {
      renderTasksStage();
    } else {
      renderSummaryStage();
    }

    refreshIcons();
  }

  /* ==========================================================================
     Etapa 0: Tela Inicial
     ========================================================================== */

  function unlockConsentTerms() {
    if (state.termsRead) return;
    state.termsRead = true;
    els.consentBoxWrap.classList.add("is-read");
    els.consentReadStatus.classList.add("is-read");
    els.consentReadStatus.innerHTML = "<i data-lucide=\"check\" aria-hidden=\"true\"></i><span>Leitura concluída</span>";
    els.rcleConsent.disabled = false;
    els.rcleConsentLabel.classList.remove("choice-item--disabled");
    els.welcomeConsentHint.textContent = "Termo lido. Marque a caixa acima para confirmar sua participação.";
    updateWelcomeSubmitState();
    refreshIcons();
  }

  function checkConsentScroll() {
    if (state.termsRead || !els.consentTermsBox) return;
    var el = els.consentTermsBox;
    if (el.clientHeight === 0) return;
    var reachedBottom = el.scrollHeight <= el.clientHeight + 8 || (el.scrollTop + el.clientHeight >= el.scrollHeight - 16);
    if (reachedBottom) {
      unlockConsentTerms();
    }
  }

  function updateWelcomeSubmitState() {
    var hasCourse = Boolean(els.welcomeCourseSelect.value);
    var hasConsent = Boolean(els.rcleConsent.checked);
    var canStart = state.devMode || (hasCourse && state.termsRead && hasConsent);
    els.startSurveyBtn.disabled = !canStart;

    if (state.devMode) {
      els.welcomeReadyHint.textContent = "Modo desenvolvedor ativo";
    } else if (!hasCourse && !state.termsRead) {
      els.welcomeReadyHint.textContent = "Selecione o curso e leia o termo até o final para iniciar";
    } else if (!hasCourse) {
      els.welcomeReadyHint.textContent = "Selecione seu curso para liberar o início";
    } else if (!state.termsRead) {
      els.welcomeReadyHint.textContent = "Arraste o termo até o final para liberar o aceite";
    } else if (!hasConsent) {
      els.welcomeReadyHint.textContent = "Marque a caixa de concordância para iniciar";
    } else {
      els.welcomeReadyHint.textContent = "Tudo pronto para iniciar";
    }
  }

  function renderWelcomeView() {
    els.rcleConsent.checked = Boolean(
      state.activeAreaId ? getActiveAreaState().rcleAccepted : state.welcomeConsentChecked
    );

    if (state.termsRead) {
      els.consentBoxWrap.classList.add("is-read");
      els.consentReadStatus.classList.add("is-read");
      els.consentReadStatus.innerHTML = "<i data-lucide=\"check\" aria-hidden=\"true\"></i><span>Leitura concluída</span>";
      els.rcleConsent.disabled = false;
      els.rcleConsentLabel.classList.remove("choice-item--disabled");
      els.welcomeConsentHint.textContent = "Termo lido. Marque a caixa acima para confirmar sua participação.";
    } else {
      els.consentBoxWrap.classList.remove("is-read");
      els.consentReadStatus.classList.remove("is-read");
      els.consentReadStatus.innerHTML = "<i data-lucide=\"arrow-down\" aria-hidden=\"true\"></i><span>Role até o final</span>";
      els.rcleConsent.disabled = true;
      els.rcleConsentLabel.classList.add("choice-item--disabled");
      els.welcomeConsentHint.textContent = "Arraste o termo acima até o final para liberar a caixa de confirmação";
    }

    if (state.selectedCourse && state.activeAreaId) {
      var val = state.activeAreaId + "::" + state.selectedCourse;
      els.welcomeCourseSelect.value = val;
      var area = DATA.getAreaById(state.activeAreaId);
      els.welcomeAreaName.textContent = "Área: " + area.name;
      els.welcomeAreaPreview.hidden = false;
    } else {
      els.welcomeCourseSelect.value = "";
      els.welcomeAreaPreview.hidden = true;
    }

    updateWelcomeSubmitState();
    global.requestAnimationFrame(checkConsentScroll);
  }

  function validateAndStart() {
    var hasCourse = Boolean(els.welcomeCourseSelect.value);
    var hasConsent = Boolean(els.rcleConsent.checked);

    els.welcomeCourseError.hidden = true;
    els.welcomeCourseSelect.removeAttribute("aria-invalid");
    els.welcomeConsentError.hidden = true;
    els.rcleConsent.removeAttribute("aria-invalid");

    if (!state.devMode) {
      var firstInvalid = null;
      if (!hasCourse) {
        els.welcomeCourseSelect.setAttribute("aria-invalid", "true");
        els.welcomeCourseError.textContent = "Selecione seu curso para continuar.";
        els.welcomeCourseError.hidden = false;
        firstInvalid = els.welcomeCourseSelect;
      }
      if (!state.termsRead) {
        els.welcomeConsentError.textContent = "Role o termo de consentimento até o final para liberar o aceite.";
        els.welcomeConsentError.hidden = false;
        if (!firstInvalid) firstInvalid = els.consentTermsBox;
      } else if (!hasConsent) {
        els.rcleConsent.setAttribute("aria-invalid", "true");
        els.welcomeConsentError.textContent = "Confirme o aceite de participação para continuar.";
        els.welcomeConsentError.hidden = false;
        if (!firstInvalid) firstInvalid = els.rcleConsent;
      }
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }
    }

    if (!state.activeAreaId) {
      setArea("agrarias", { skipRender: true });
    }
    goToStep(1);
  }

  /* ==========================================================================
     Etapas 1 a 3: Questionário (3 blocos)
     ========================================================================== */

  function renderQuestionnaireBlock(blockIndex) {
    var block = DATA.BLOCKS[blockIndex];
    var area = DATA.getAreaById(getEffectiveAreaId());
    var areaState = getActiveAreaState();

    els.qAreaLabel.textContent = getContextLabel(area);
    els.qStageCounter.textContent = "Etapa " + (blockIndex + 1) + " de " + STEP_COUNT_FOR_PROGRESS;
    els.blockHeading.textContent = block.title;
    els.blockSubtitle.textContent = block.subtitle;

    els.questionsContainer.innerHTML = "";
    block.questions.forEach(function (q, idx) {
      els.questionsContainer.appendChild(buildQuestionNode(q, areaState, idx));
    });

    els.nextStepLabel.textContent = blockIndex === DATA.BLOCKS.length - 1
      ? "Ir para atividades práticas"
      : "Continuar";
  }

  function buildQuestionNode(q, areaState, questionIndex) {
    var fieldset = document.createElement("fieldset");
    fieldset.className = "question-fieldset";

    var legend = document.createElement("legend");
    legend.className = "question-legend";

    var metaRow = document.createElement("span");
    metaRow.className = "question-meta-row";

    var qNum = document.createElement("span");
    qNum.className = "question-num mono";
    var displayNum = (questionIndex + 1) < 10 ? "0" + (questionIndex + 1) : String(questionIndex + 1);
    qNum.textContent = "Questão " + displayNum;
    metaRow.appendChild(qNum);

    var qCode = document.createElement("span");
    qCode.className = "question-code dev-only mono";
    qCode.textContent = q.code;
    metaRow.appendChild(qCode);

    var stmtSpan = document.createElement("span");
    stmtSpan.className = "question-statement";
    stmtSpan.textContent = q.label;

    legend.appendChild(metaRow);
    legend.appendChild(stmtSpan);
    fieldset.appendChild(legend);

    var bodyWrap = document.createElement("div");
    bodyWrap.className = "question-body";

    if (q.hint) {
      var fsHint = document.createElement("p");
      fsHint.className = "field-hint";
      fsHint.textContent = q.hint;
      bodyWrap.appendChild(fsHint);
    }

    var list = document.createElement("div");
    list.className = q.type === "likert" ? "likert-grid" : "choice-list";

    var isCheckbox = q.type === "checkbox";
    var currentVal = areaState.answers[q.id];
    var selectedList = Array.isArray(currentVal) ? currentVal : [];

    q.options.forEach(function (opt, idx) {
      var inputId = q.id + "_" + idx;
      var itemLabel = document.createElement("label");
      itemLabel.className = "choice-item";
      itemLabel.setAttribute("for", inputId);

      var input = document.createElement("input");
      input.type = isCheckbox ? "checkbox" : "radio";
      input.id = inputId;
      input.name = q.id;
      input.value = opt.value;

      if (isCheckbox) {
        input.checked = selectedList.indexOf(opt.value) !== -1;
        input.addEventListener("change", function () {
          var st = getActiveAreaState();
          var prev = Array.isArray(st.answers[q.id]) ? st.answers[q.id].slice() : [];
          if (input.checked) {
            if (prev.indexOf(opt.value) === -1) prev.push(opt.value);
          } else {
            prev = prev.filter(function (v) { return v !== opt.value; });
          }
          st.answers[q.id] = prev;
        });
      } else {
        input.checked = currentVal === opt.value;
        input.addEventListener("change", function () {
          if (input.checked) getActiveAreaState().answers[q.id] = opt.value;
        });
      }

      itemLabel.appendChild(input);

      if (q.type === "likert") {
        var numSpan = document.createElement("span");
        numSpan.className = "likert-num mono";
        numSpan.textContent = opt.num;
        var labelSpan = document.createElement("span");
        labelSpan.className = "likert-label";
        labelSpan.textContent = opt.label;
        itemLabel.appendChild(numSpan);
        itemLabel.appendChild(labelSpan);
      } else {
        var optSpan = document.createElement("span");
        optSpan.textContent = opt.label;
        itemLabel.appendChild(optSpan);
      }

      list.appendChild(itemLabel);
    });

    bodyWrap.appendChild(list);
    fieldset.appendChild(bodyWrap);
    return fieldset;
  }

  /* ==========================================================================
     Etapa 4: Atividades Práticas + Chat Isolado por Atividade
     ========================================================================== */

  function getActiveTaskObject() {
    var tasks = DATA.getTasksForArea(getEffectiveAreaId());
    for (var i = 0; i < tasks.length; i++) {
      if (tasks[i].id === state.activeTaskId) return tasks[i];
    }
    return tasks[0];
  }

  function renderTasksStage() {
    var areaId = getEffectiveAreaId();
    var area = DATA.getAreaById(areaId);
    var areaState = getActiveAreaState();
    var tasks = DATA.getTasksForArea(areaId);
    var task = getActiveTaskObject();
    var counts = getTaskCountMap(areaState);

    els.tasksAreaLabel.textContent = getContextLabel(area);

    /* Abas das 4 atividades */
    els.taskTabs.innerHTML = "";
    tasks.forEach(function (t) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "task-tab-btn";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", t.id === task.id ? "true" : "false");

      var topRow = document.createElement("div");
      topRow.className = "task-tab-top";

      var idxSpan = document.createElement("span");
      idxSpan.className = "task-tab-index mono";
      idxSpan.textContent = t.indexLabel;
      topRow.appendChild(idxSpan);

      if ((areaState.taskAnswers[t.id] || "").trim().length > 0) {
        var checkIcon = document.createElement("i");
        checkIcon.className = "task-tab-check";
        checkIcon.setAttribute("data-lucide", "check");
        checkIcon.setAttribute("aria-hidden", "true");
        topRow.appendChild(checkIcon);
      }

      var labelSpan = document.createElement("span");
      labelSpan.className = "task-tab-label";
      labelSpan.textContent = t.shortLabel;

      var devSpan = document.createElement("span");
      devSpan.className = "task-tab-dev dev-only mono";
      devSpan.dataset.tabDev = t.id;
      var msgQty = counts[t.id] || 0;
      var secs = areaState.taskTimeSeconds[t.id] || 0;
      devSpan.textContent = msgQty + " msgs · " + formatDuration(secs);

      btn.appendChild(topRow);
      btn.appendChild(labelSpan);
      btn.appendChild(devSpan);

      btn.addEventListener("click", function () {
        state.activeTaskId = t.id;
        renderTasksStage();
        refreshIcons();
      });

      els.taskTabs.appendChild(btn);
    });

    /* Enunciado da atividade */
    els.taskCodeLabel.textContent = task.code + " de 04";
    els.taskDifficultyPill.textContent = task.difficultyLabel;
    els.taskDifficultyPill.dataset.level = task.difficulty;
    els.taskCardTitle.textContent = task.title;
    els.taskCardContext.textContent = task.context;
    els.taskCardStatement.textContent = task.statement;

    els.taskCriteriaList.innerHTML = "";
    task.criteria.forEach(function (criterion) {
      var li = document.createElement("li");
      li.textContent = criterion;
      els.taskCriteriaList.appendChild(li);
    });

    /* Resposta final */
    var currentAnswer = areaState.taskAnswers[task.id] || "";
    els.taskAnswerInput.value = currentAnswer;
    updateAnswerWordCount(currentAnswer);

    var taskIndex = tasks.findIndex(function (t) { return t.id === task.id; });
    els.prevTaskLabel.textContent = taskIndex <= 0 ? "Voltar ao questionário" : "Atividade anterior";
    els.nextTaskLabel.textContent = taskIndex === tasks.length - 1
      ? "Finalizar participação"
      : "Próxima atividade";

    /* Chat dedicado exclusivamente a esta atividade */
    els.chatTaskSubtitle.textContent = "Conversa da " + task.code.toLowerCase();
    renderChatMessages(task);
    renderChatSuggestions(task);
    updateDevTelemetryUI();
    refreshIcons();
  }

  function updateAnswerWordCount(text) {
    var words = countWords(text);
    els.answerWordCount.textContent = words + (words === 1 ? " palavra" : " palavras");
  }

  function renderChatSuggestions(task) {
    els.chatSuggestions.innerHTML = "";
    task.promptSuggestions.forEach(function (suggestion, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "suggestion-chip";
      btn.textContent = "Prompt teste " + (idx + 1);
      btn.title = suggestion;
      btn.addEventListener("click", function () {
        els.chatInput.value = suggestion;
        els.chatInput.focus();
      });
      els.chatSuggestions.appendChild(btn);
    });
  }

  function renderChatMessages(task) {
    var areaState = getActiveAreaState();
    var visibleLogs = areaState.interactions.filter(function (item) {
      return item.taskId === task.id;
    });

    els.chatMessages.innerHTML = "";

    if (visibleLogs.length === 0) {
      var empty = document.createElement("div");
      empty.className = "chat-empty";
      var p1 = document.createElement("p");
      p1.textContent = "Nenhuma mensagem nesta atividade ainda.";
      var p2 = document.createElement("p");
      p2.textContent = "Use este espaço se desejar apoio para estruturar ideias ou revisar sua resposta. Cada atividade possui seu próprio chat.";
      empty.appendChild(p1);
      empty.appendChild(p2);
      els.chatMessages.appendChild(empty);
      return;
    }

    visibleLogs.forEach(function (entry) {
      /* Mensagem do participante */
      var userBubble = document.createElement("div");
      userBubble.className = "msg-bubble msg-bubble--user";

      var userMeta = document.createElement("div");
      userMeta.className = "msg-meta";
      var userLabel = document.createElement("span");
      userLabel.textContent = "Você";
      var userDev = document.createElement("span");
      userDev.className = "msg-dev-meta dev-only mono";
      userDev.textContent = "Prompt #" + entry.turnInTask + " · " + formatDuration(entry.elapsedSeconds);
      userMeta.appendChild(userLabel);
      userMeta.appendChild(userDev);

      var userBody = document.createElement("div");
      userBody.className = "msg-body";
      var userP = document.createElement("p");
      userP.textContent = entry.prompt;
      userBody.appendChild(userP);

      userBubble.appendChild(userMeta);
      userBubble.appendChild(userBody);
      els.chatMessages.appendChild(userBubble);

      /* Resposta do assistente */
      var aiBubble = document.createElement("div");
      aiBubble.className = "msg-bubble msg-bubble--ai";

      var aiMeta = document.createElement("div");
      aiMeta.className = "msg-meta";
      var aiLabel = document.createElement("span");
      aiLabel.textContent = "Assistente";

      var copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "msg-copy-btn";
      copyBtn.innerHTML = "<i data-lucide=\"copy\" aria-hidden=\"true\"></i><span>Copiar</span>";
      copyBtn.addEventListener("click", function () {
        var plain = [entry.aiResponse.lead]
          .concat(entry.aiResponse.bullets, [entry.aiResponse.footnote])
          .filter(Boolean)
          .join("\n");
        copyToClipboard(plain, function () {
          copyBtn.innerHTML = "<i data-lucide=\"check\" aria-hidden=\"true\"></i><span>Copiado</span>";
          refreshIcons();
          setTimeout(function () {
            copyBtn.innerHTML = "<i data-lucide=\"copy\" aria-hidden=\"true\"></i><span>Copiar</span>";
            refreshIcons();
          }, 1800);
        });
      });

      aiMeta.appendChild(aiLabel);
      aiMeta.appendChild(copyBtn);

      var aiBody = document.createElement("div");
      aiBody.className = "msg-body";

      var leadP = document.createElement("p");
      leadP.textContent = entry.aiResponse.lead;
      aiBody.appendChild(leadP);

      if (entry.aiResponse.bullets && entry.aiResponse.bullets.length > 0) {
        var ul = document.createElement("ul");
        entry.aiResponse.bullets.forEach(function (b) {
          var li = document.createElement("li");
          li.textContent = b;
          ul.appendChild(li);
        });
        aiBody.appendChild(ul);
      }

      if (entry.aiResponse.footnote) {
        var footP = document.createElement("p");
        footP.textContent = entry.aiResponse.footnote;
        aiBody.appendChild(footP);
      }

      aiBubble.appendChild(aiMeta);
      aiBubble.appendChild(aiBody);
      els.chatMessages.appendChild(aiBubble);
    });

    els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
  }

  function handleSendPrompt(promptText) {
    var trimmed = promptText.trim();
    if (!trimmed) return;

    var area = DATA.getAreaById(getEffectiveAreaId());
    var areaState = getActiveAreaState();
    var task = getActiveTaskObject();

    var counts = getTaskCountMap(areaState);
    var turnInTask = (counts[task.id] || 0) + 1;
    var turnGlobal = areaState.interactions.length + 1;

    var reply = DATA.generateSimulatedReply({
      area: area,
      task: task,
      prompt: trimmed,
      turnIndex: turnInTask
    });

    var interaction = {
      id: "int_" + Date.now() + "_" + turnGlobal,
      areaId: area.id,
      taskId: task.id,
      taskCode: task.code,
      taskTitle: task.title,
      difficulty: task.difficulty,
      difficultyLabel: task.difficultyLabel,
      turnInTask: turnInTask,
      turnGlobal: turnGlobal,
      timestampIso: new Date().toISOString(),
      elapsedSeconds: state.globalElapsedSeconds,
      prompt: trimmed,
      aiResponse: reply
    };

    els.chatInput.value = "";
    var reducedMotion = global.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      areaState.interactions.push(interaction);
      renderTasksStage();
      return;
    }

    areaState.interactions.push(Object.assign({}, interaction, {
      aiResponse: {
        lead: "Escrevendo resposta...",
        bullets: [],
        footnote: ""
      }
    }));
    renderTasksStage();

    setTimeout(function () {
      var idx = areaState.interactions.findIndex(function (item) { return item.id === interaction.id; });
      if (idx !== -1) {
        areaState.interactions[idx] = interaction;
      }
      renderTasksStage();
    }, 360);
  }

  /* ==========================================================================
     Drawer Mobile (< 1024px)
     ========================================================================== */

  var desktopMedia = global.matchMedia("(min-width: 1024px)");

  function openMobileChat() {
    if (desktopMedia.matches) return;
    state.mobileChatOpen = true;
    els.aiChatPanel.classList.add("is-open");
    els.aiChatPanel.setAttribute("role", "dialog");
    els.aiChatPanel.setAttribute("aria-modal", "true");
    els.chatBackdrop.hidden = false;
    els.mobileChatBtn.setAttribute("aria-expanded", "true");

    if (els.devBar) els.devBar.inert = true;
    if (els.tasksHeader) els.tasksHeader.inert = true;
    els.tasksColumn.inert = true;
    els.mobileChatBtn.inert = true;
    if (els.appFooter) els.appFooter.inert = true;

    els.closeChatBtn.focus();
  }

  function closeMobileChat() {
    state.mobileChatOpen = false;
    els.aiChatPanel.classList.remove("is-open");
    els.aiChatPanel.removeAttribute("role");
    els.aiChatPanel.removeAttribute("aria-modal");
    els.chatBackdrop.hidden = true;
    els.mobileChatBtn.setAttribute("aria-expanded", "false");

    if (els.devBar) els.devBar.inert = false;
    if (els.tasksHeader) els.tasksHeader.inert = false;
    els.tasksColumn.inert = false;
    els.mobileChatBtn.inert = false;
    if (els.appFooter) els.appFooter.inert = false;

    if (!desktopMedia.matches && state.currentStep === 4) {
      els.mobileChatBtn.focus();
    }
  }

  desktopMedia.addEventListener("change", function (e) {
    if (e.matches && state.mobileChatOpen) {
      closeMobileChat();
    }
  });

  /* ==========================================================================
     Conclusão e Payload Estruturado (Coleta Discreta)
     ========================================================================== */

  function buildCollectionPayload() {
    var areaId = getEffectiveAreaId();
    var area = DATA.getAreaById(areaId);
    var areaState = getActiveAreaState();
    var tasks = DATA.getTasksForArea(areaId);
    var counts = getTaskCountMap(areaState);
    var tasksWithAi = 0;
    var answeredTasks = 0;

    tasks.forEach(function (t) {
      if ((counts[t.id] || 0) > 0) tasksWithAi += 1;
      if ((areaState.taskAnswers[t.id] || "").trim().length > 0) answeredTasks += 1;
    });

    return {
      schemaVersion: "2.0",
      sessionStartedAt: state.sessionStartedAt,
      exportedAt: new Date().toISOString(),
      participant: {
        course: state.selectedCourse || areaState.selectedCourse || null,
        areaId: area.id,
        areaName: area.name,
        consentAccepted: Boolean(areaState.rcleAccepted || state.welcomeConsentChecked)
      },
      timing: {
        totalElapsedSeconds: state.globalElapsedSeconds,
        totalFormatted: formatDuration(state.globalElapsedSeconds),
        byStageSeconds: {
          etapa0_inicio: state.stepTimeSeconds[0],
          etapa1_perfil_uso: state.stepTimeSeconds[1],
          etapa2_letramento: state.stepTimeSeconds[2],
          etapa3_percepcoes: state.stepTimeSeconds[3],
          etapa4_atividades: state.stepTimeSeconds[4]
        },
        byTaskSeconds: Object.assign({}, areaState.taskTimeSeconds)
      },
      interactionMetrics: {
        totalPromptsSent: areaState.interactions.length,
        promptsByTask: counts,
        tasksUsingAiCount: tasksWithAi,
        tasksAnsweredCount: answeredTasks,
        averagePromptsPerTask: Number((areaState.interactions.length / tasks.length).toFixed(2))
      },
      questionnaire: {
        answers: areaState.answers
      },
      taskSubmissions: tasks.map(function (t) {
        return {
          taskId: t.id,
          code: t.code,
          title: t.title,
          difficulty: t.difficulty,
          timeSpentSeconds: areaState.taskTimeSeconds[t.id] || 0,
          promptsCount: counts[t.id] || 0,
          finalAnswer: areaState.taskAnswers[t.id] || ""
        };
      }),
      aiInteractions: areaState.interactions.map(function (entry) {
        return {
          turnGlobal: entry.turnGlobal,
          turnInTask: entry.turnInTask,
          taskId: entry.taskId,
          difficulty: entry.difficulty,
          elapsedSeconds: entry.elapsedSeconds,
          timestampIso: entry.timestampIso,
          prompt: entry.prompt,
          aiResponseText: [entry.aiResponse.lead]
            .concat(entry.aiResponse.bullets, [entry.aiResponse.footnote])
            .filter(Boolean)
            .join(" ")
        };
      })
    };
  }

  function renderSummaryStage() {
    var payload = buildCollectionPayload();
    var area = DATA.getAreaById(getEffectiveAreaId());

    els.summaryAreaBadge.textContent = area.name;
    els.summaryAreaContext.textContent = payload.participant.course
      ? "Curso informado: " + payload.participant.course
      : "Visão visível apenas no modo desenvolvedor";

    var kpis = [
      { label: "Tempo total", value: payload.timing.totalFormatted },
      { label: "Prompts enviados", value: String(payload.interactionMetrics.totalPromptsSent) },
      { label: "Atividades com IA", value: payload.interactionMetrics.tasksUsingAiCount + " / 4" },
      { label: "Respostas finais", value: payload.interactionMetrics.tasksAnsweredCount + " / 4" }
    ];

    els.summaryKpis.innerHTML = "";
    kpis.forEach(function (k) {
      var card = document.createElement("div");
      card.className = "kpi-card";
      card.innerHTML = "<span class=\"kpi-card__label\">" + k.label + "</span><span class=\"kpi-card__value mono\">" + k.value + "</span>";
      els.summaryKpis.appendChild(card);
    });

    els.summaryTasksTbody.innerHTML = "";
    payload.taskSubmissions.forEach(function (sub) {
      var tr = document.createElement("tr");
      var statusTxt = sub.finalAnswer.trim()
        ? countWords(sub.finalAnswer) + " palavras"
        : "Em branco";
      tr.innerHTML =
        "<td><strong>" + sub.code + "</strong> · " + escapeHtml(sub.title) + "</td>" +
        "<td>" + escapeHtml(sub.difficulty) + "</td>" +
        "<td class=\"mono\">" + formatDuration(sub.timeSpentSeconds) + "</td>" +
        "<td class=\"mono\">" + sub.promptsCount + "</td>" +
        "<td>" + statusTxt + "</td>";
      els.summaryTasksTbody.appendChild(tr);
    });

    els.summaryInteractionsList.innerHTML = "";
    if (payload.aiInteractions.length === 0) {
      var empty = document.createElement("p");
      empty.className = "field-hint";
      empty.textContent = "Nenhum prompt enviado ao assistente nesta sessão.";
      els.summaryInteractionsList.appendChild(empty);
    } else {
      payload.aiInteractions.forEach(function (item) {
        var card = document.createElement("div");
        card.className = "log-card";
        card.innerHTML =
          "<div class=\"log-card__head\">" +
            "<span><strong>" + escapeHtml(item.taskId.toUpperCase()) + "</strong> · Prompt #" + item.turnInTask + " (global #" + item.turnGlobal + ")</span>" +
            "<span class=\"mono\">" + formatDuration(item.elapsedSeconds) + "</span>" +
          "</div>" +
          "<p><strong>Prompt:</strong> " + escapeHtml(item.prompt) + "</p>" +
          "<p><strong>Assistente:</strong> " + escapeHtml(item.aiResponseText) + "</p>";
        els.summaryInteractionsList.appendChild(card);
      });
    }
  }

  function downloadPayloadJson() {
    var payload = buildCollectionPayload();
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "coleta-pesquisa-" + payload.participant.areaId + ".json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function openTelemetryDialog() {
    var payload = buildCollectionPayload();
    els.dialogMetrics.innerHTML =
      "<div class=\"kpi-card\"><span class=\"kpi-card__label\">Curso / Área</span><span class=\"kpi-card__value\" style=\"font-size:15px\">" + escapeHtml(payload.participant.course || payload.participant.areaName) + "</span></div>" +
      "<div class=\"kpi-card\"><span class=\"kpi-card__label\">Tempo acumulado</span><span class=\"kpi-card__value mono\" style=\"font-size:18px\">" + payload.timing.totalFormatted + "</span></div>" +
      "<div class=\"kpi-card\"><span class=\"kpi-card__label\">Prompts à IA</span><span class=\"kpi-card__value mono\" style=\"font-size:18px\">" + payload.interactionMetrics.totalPromptsSent + "</span></div>";

    els.telemetryJsonPreview.textContent = JSON.stringify(payload, null, 2);
    els.telemetryDialog.showModal();
  }

  function resetSession() {
    var keepDev = state.devMode;
    state = createInitialState();
    state.devMode = keepDev;
    clearAreaTheme();
    if (els.consentTermsBox) els.consentTermsBox.scrollTop = 0;
    els.welcomeCourseError.hidden = true;
    els.welcomeCourseSelect.removeAttribute("aria-invalid");
    els.welcomeConsentError.hidden = true;
    els.rcleConsent.removeAttribute("aria-invalid");
    els.summaryCopyFeedback.textContent = "";
    if (keepDev) setArea("agrarias", { skipRender: true });
    goToStep(0);
    updateDevTelemetryUI();
  }

  function copyToClipboard(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone).catch(function () {
        fallbackCopy(text, onDone);
      });
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function fallbackCopy(text, onDone) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.className = "visually-hidden";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
    if (onDone) onDone();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ==========================================================================
     Eventos
     ========================================================================== */

  els.welcomeCourseSelect.addEventListener("change", function () {
    var parsed = DATA.parseCourseSelection(els.welcomeCourseSelect.value);
    els.welcomeCourseError.hidden = true;
    els.welcomeCourseSelect.removeAttribute("aria-invalid");

    if (!parsed.areaId) {
      state.selectedCourse = "";
      clearAreaTheme();
      updateWelcomeSubmitState();
      return;
    }

    state.selectedCourse = parsed.courseName;
    setArea(parsed.areaId, { skipRender: true });
    getActiveAreaState().selectedCourse = parsed.courseName;
    updateWelcomeSubmitState();
  });

  els.consentTermsBox.addEventListener("scroll", checkConsentScroll);

  els.rcleConsent.addEventListener("change", function () {
    var checked = Boolean(els.rcleConsent.checked);
    state.welcomeConsentChecked = checked;
    if (state.activeAreaId) {
      getActiveAreaState().rcleAccepted = checked;
    }
    if (checked) {
      els.welcomeConsentError.hidden = true;
      els.rcleConsent.removeAttribute("aria-invalid");
    }
    updateWelcomeSubmitState();
  });

  els.startSurveyBtn.addEventListener("click", validateAndStart);

  els.prevStepBtn.addEventListener("click", function () {
    if (state.currentStep > 0) goToStep(state.currentStep - 1);
  });

  els.nextStepBtn.addEventListener("click", function () {
    if (state.currentStep < 4) goToStep(state.currentStep + 1);
  });

  els.prevTaskBtn.addEventListener("click", function () {
    var tasks = DATA.getTasksForArea(getEffectiveAreaId());
    var idx = tasks.findIndex(function (t) { return t.id === state.activeTaskId; });
    if (idx > 0) {
      state.activeTaskId = tasks[idx - 1].id;
      renderTasksStage();
    } else {
      goToStep(3);
    }
  });

  els.nextTaskBtn.addEventListener("click", function () {
    var tasks = DATA.getTasksForArea(getEffectiveAreaId());
    var idx = tasks.findIndex(function (t) { return t.id === state.activeTaskId; });
    if (idx < tasks.length - 1) {
      state.activeTaskId = tasks[idx + 1].id;
      renderTasksStage();
    } else {
      goToStep(5);
    }
  });

  els.taskAnswerInput.addEventListener("input", function () {
    var val = els.taskAnswerInput.value;
    getActiveAreaState().taskAnswers[state.activeTaskId] = val;
    updateAnswerWordCount(val);
    els.answerSaveStatus.textContent = "Salvo";

    var activeTab = els.taskTabs.querySelector('[aria-selected="true"]');
    if (activeTab) {
      var hasCheck = Boolean(activeTab.querySelector(".task-tab-check"));
      var hasText = val.trim().length > 0;
      if (hasText !== hasCheck) {
        renderTasksStage();
      }
    }
  });

  /* IME-safe Enter-to-submit no chat */
  var lastCompositionEndAt = null;
  els.chatInput.addEventListener("compositionend", function (event) {
    lastCompositionEndAt = event.timeStamp;
  });

  els.chatInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (event.isComposing || event.keyCode === 229) return;
      if (lastCompositionEndAt !== null && Math.abs(event.timeStamp - lastCompositionEndAt) < 50) return;
      els.chatForm.requestSubmit();
    }
  });

  els.chatForm.addEventListener("submit", function (event) {
    event.preventDefault();
    handleSendPrompt(els.chatInput.value);
  });

  /* Mobile drawer */
  els.mobileChatBtn.addEventListener("click", openMobileChat);
  if (els.inlineMobileChatBtn) {
    els.inlineMobileChatBtn.addEventListener("click", openMobileChat);
  }
  els.closeChatBtn.addEventListener("click", closeMobileChat);
  els.chatBackdrop.addEventListener("click", closeMobileChat);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && state.mobileChatOpen) {
      closeMobileChat();
    }
    if (event.altKey && event.shiftKey && (event.key === "D" || event.key === "d")) {
      event.preventDefault();
      setDevMode(!state.devMode);
    }
  });

  /* Modo Desenvolvedor */
  els.toggleDevBtn.addEventListener("click", function () {
    setDevMode(!state.devMode);
  });

  els.closeDevBtn.addEventListener("click", function () {
    setDevMode(false);
  });

  els.areaButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setArea(btn.dataset.areaBtn);
    });
  });

  /* Dialog de Telemetria (inclui fallback para navegadores sem closedBy) */
  els.openTelemetryBtn.addEventListener("click", openTelemetryDialog);
  els.closeTelemetryBtn.addEventListener("click", function () {
    els.telemetryDialog.close();
  });

  if (!("closedBy" in HTMLDialogElement.prototype)) {
    els.telemetryDialog.addEventListener("click", function (event) {
      if (event.target !== els.telemetryDialog) return;
      var rect = els.telemetryDialog.getBoundingClientRect();
      var inside = (
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width
      );
      if (!inside) els.telemetryDialog.close();
    });
  }

  els.dialogCopyJsonBtn.addEventListener("click", function () {
    var json = JSON.stringify(buildCollectionPayload(), null, 2);
    copyToClipboard(json, function () {
      els.dialogCopyJsonBtn.innerHTML = "<i data-lucide=\"check\" aria-hidden=\"true\"></i><span>Copiado</span>";
      refreshIcons();
      setTimeout(function () {
        els.dialogCopyJsonBtn.innerHTML = "<i data-lucide=\"copy\" aria-hidden=\"true\"></i><span>Copiar JSON</span>";
        refreshIcons();
      }, 1800);
    });
  });

  els.dialogDownloadJsonBtn.addEventListener("click", downloadPayloadJson);

  /* Ações da tela final */
  els.restartSessionBtn.addEventListener("click", resetSession);

  els.backToTasksBtn.addEventListener("click", function () {
    goToStep(4);
  });

  els.copyJsonBtn.addEventListener("click", function () {
    var json = JSON.stringify(buildCollectionPayload(), null, 2);
    copyToClipboard(json, function () {
      els.summaryCopyFeedback.textContent = "JSON copiado para a área de transferência.";
    });
  });

  els.downloadJsonBtn.addEventListener("click", function () {
    downloadPayloadJson();
    els.summaryCopyFeedback.textContent = "Arquivo JSON baixado com os registros desta sessão.";
  });

  /* Inicialização */
  populateCourseSelect();
  setDevMode(state.devMode);
})(window);
