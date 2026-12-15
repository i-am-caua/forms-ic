/* Protótipo IC — estado por área, cronômetro, chat lateral simulado, drawer mobile e exportação JSON */
(function (global) {
  "use strict";

  var DATA = global.IC_DATA;
  if (!DATA) return;

  var TOTAL_STEPS = DATA.BLOCKS.length + 1; // 0..4 questionário + 5 tarefas

  function createEmptyAreaState(areaId) {
    return {
      areaId: areaId,
      rcleAccepted: false,
      answers: {},
      taskAnswers: { t1: "", t2: "", t3: "", t4: "" },
      taskTimeSeconds: { t1: 0, t2: 0, t3: 0, t4: 0 },
      interactions: []
    };
  }

  var state = {
    activeAreaId: "agrarias",
    currentStep: 0, // 0..4 = blocos, 5 = tarefas, 6 = resumo
    activeTaskId: "t1",
    chatScope: "task", // "task" | "all"
    mobileChatOpen: false,
    sessionStartedAt: new Date().toISOString(),
    globalElapsedSeconds: 0,
    stepTimeSeconds: [0, 0, 0, 0, 0, 0],
    timerRunning: true,
    areas: {
      agrarias: createEmptyAreaState("agrarias"),
      exatas: createEmptyAreaState("exatas"),
      gestao: createEmptyAreaState("gestao"),
      professores: createEmptyAreaState("professores")
    }
  };

  /* Referências DOM */
  var els = {
    appHeader: document.getElementById("app-header"),
    stepNav: document.getElementById("step-nav"),
    stepList: document.getElementById("step-list"),
    progressFill: document.getElementById("progress-fill"),
    timerDisplay: document.getElementById("timer-display"),
    promptCountDisplay: document.getElementById("prompt-count-display"),
    openTelemetryBtn: document.getElementById("open-telemetry-btn"),
    areaButtons: Array.prototype.slice.call(document.querySelectorAll("[data-area-btn]")),

    questionnaireView: document.getElementById("questionnaire-view"),
    activeAreaBadge: document.getElementById("active-area-badge"),
    blockCodeBadge: document.getElementById("block-code-badge"),
    blockHeading: document.getElementById("block-heading"),
    blockSubtitle: document.getElementById("block-subtitle"),
    blockNote: document.getElementById("block-note"),
    rcleBox: document.getElementById("rcle-box"),
    questionsContainer: document.getElementById("questions-container"),
    prevStepBtn: document.getElementById("prev-step-btn"),
    nextStepBtn: document.getElementById("next-step-btn"),
    nextStepLabel: document.getElementById("next-step-label"),

    tasksView: document.getElementById("tasks-view"),
    tasksColumn: document.getElementById("tasks-column"),
    tasksAreaBadge: document.getElementById("tasks-area-badge"),
    taskTimerBadge: document.getElementById("task-timer-badge"),
    taskPromptsBadge: document.getElementById("task-prompts-badge"),
    tasksHeading: document.getElementById("tasks-heading"),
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
    nextTaskBtn: document.getElementById("next-task-btn"),
    nextTaskLabel: document.getElementById("next-task-label"),

    aiChatPanel: document.getElementById("ai-chat-panel"),
    closeChatBtn: document.getElementById("close-chat-btn"),
    chatBackdrop: document.getElementById("chat-backdrop"),
    mobileChatBtn: document.getElementById("mobile-chat-btn"),
    mobileChatBadge: document.getElementById("mobile-chat-badge"),
    scopeButtons: Array.prototype.slice.call(document.querySelectorAll("[data-chat-scope]")),
    chatTurnCounter: document.getElementById("chat-turn-counter"),
    chatMessages: document.getElementById("chat-messages"),
    chatSuggestions: document.getElementById("chat-suggestions"),
    chatForm: document.getElementById("chat-form"),
    chatInput: document.getElementById("chat-input"),
    chatSendBtn: document.getElementById("chat-send-btn"),

    summaryView: document.getElementById("summary-view"),
    summaryAreaBadge: document.getElementById("summary-area-badge"),
    summaryHeading: document.getElementById("summary-heading"),
    summaryKpis: document.getElementById("summary-kpis"),
    summaryTasksTbody: document.getElementById("summary-tasks-tbody"),
    summaryInteractionsList: document.getElementById("summary-interactions-list"),
    backToTasksBtn: document.getElementById("back-to-tasks-btn"),
    copyJsonBtn: document.getElementById("copy-json-btn"),
    downloadJsonBtn: document.getElementById("download-json-btn"),
    summaryCopyFeedback: document.getElementById("summary-copy-feedback"),

    telemetryDialog: document.getElementById("telemetry-dialog"),
    closeTelemetryBtn: document.getElementById("close-telemetry-btn"),
    dialogMetrics: document.getElementById("dialog-metrics"),
    dialogCopyJsonBtn: document.getElementById("dialog-copy-json-btn"),
    telemetryJsonPreview: document.getElementById("telemetry-json-preview")
  };

  function getActiveAreaState() {
    return state.areas[state.activeAreaId];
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

  /* ==========================================================================
     Cronômetro de formulário, blocos e tarefas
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
    if (state.currentStep === 5) {
      var areaState = getActiveAreaState();
      areaState.taskTimeSeconds[state.activeTaskId] = (areaState.taskTimeSeconds[state.activeTaskId] || 0) + delta;
    }

    updateTimersUI();
  }, 1000);

  function updateTimersUI() {
    els.timerDisplay.textContent = formatDuration(state.globalElapsedSeconds);
    var areaState = getActiveAreaState();
    var taskSecs = areaState.taskTimeSeconds[state.activeTaskId] || 0;
    els.taskTimerBadge.textContent = formatDuration(taskSecs) + " na tarefa";
  }

  function updatePromptCountersUI() {
    var areaState = getActiveAreaState();
    var total = areaState.interactions.length;
    var byTask = getTaskCountMap(areaState);
    var currentCount = byTask[state.activeTaskId] || 0;

    els.promptCountDisplay.textContent = String(total);
    els.taskPromptsBadge.textContent = currentCount + (currentCount === 1 ? " msg IA" : " msgs IA");
    els.mobileChatBadge.textContent = String(total);
    els.chatTurnCounter.textContent = "Nesta: " + currentCount + " · Total: " + total;
  }

  /* ==========================================================================
     Seletor das 4 áreas e tema visual
     ========================================================================== */

  function setArea(areaId) {
    if (!state.areas[areaId]) return;
    state.activeAreaId = areaId;

    var area = DATA.getAreaById(areaId);
    document.documentElement.dataset.area = areaId;
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", area.accent);

    els.areaButtons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.dataset.areaBtn === areaId ? "true" : "false");
    });

    els.activeAreaBadge.textContent = area.name;
    els.tasksAreaBadge.textContent = area.name;
    els.summaryAreaBadge.textContent = area.name;

    renderCurrentView();
    updatePromptCountersUI();
    updateTimersUI();
  }

  /* ==========================================================================
     Navegação por etapas (0..4 questionário, 5 tarefas, 6 resumo)
     ========================================================================== */

  function renderStepNav() {
    els.stepList.innerHTML = "";
    for (var i = 0; i < DATA.BLOCKS.length; i++) {
      addStepButton(i, DATA.BLOCKS[i].stepLabel);
    }
    addStepButton(5, "5. Tarefas + IA");

    var clampedStep = Math.min(state.currentStep, 5);
    var pct = ((clampedStep + 1) / TOTAL_STEPS) * 100;
    els.progressFill.style.width = pct.toFixed(2) + "%";
  }

  function addStepButton(stepIndex, label) {
    var li = document.createElement("li");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "step-btn";
    btn.textContent = label;
    if (state.currentStep === stepIndex) {
      btn.setAttribute("aria-current", "step");
    }
    btn.addEventListener("click", function () {
      goToStep(stepIndex);
    });
    li.appendChild(btn);
    els.stepList.appendChild(li);
  }

  function goToStep(stepIndex) {
    if (state.mobileChatOpen) closeMobileChat();
    state.currentStep = stepIndex;
    state.timerRunning = stepIndex !== 6;
    renderCurrentView();

    var targetHeading = stepIndex <= 4
      ? els.blockHeading
      : stepIndex === 5
        ? els.tasksHeading
        : els.summaryHeading;
    if (targetHeading) {
      targetHeading.focus({ preventScroll: true });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderCurrentView() {
    renderStepNav();
    var isSummary = state.currentStep === 6;
    var isTasks = state.currentStep === 5;
    var isQuestionnaire = state.currentStep <= 4;

    els.questionnaireView.hidden = !isQuestionnaire;
    els.tasksView.hidden = !isTasks;
    els.summaryView.hidden = !isSummary;
    els.mobileChatBtn.hidden = !isTasks;

    if (isQuestionnaire) {
      renderQuestionnaireBlock(state.currentStep);
    } else if (isTasks) {
      renderTasksStage();
    } else {
      renderSummaryStage();
    }
  }

  /* ==========================================================================
     Renderização do Questionário (Blocos 0 a 4)
     ========================================================================== */

  function renderQuestionnaireBlock(blockIndex) {
    var block = DATA.BLOCKS[blockIndex];
    var area = DATA.getAreaById(state.activeAreaId);
    var areaState = getActiveAreaState();

    els.activeAreaBadge.textContent = area.name;
    els.blockCodeBadge.textContent = block.code;
    els.blockHeading.textContent = block.title;
    els.blockSubtitle.textContent = block.subtitle;

    if (block.note) {
      els.blockNote.textContent = block.note;
      els.blockNote.hidden = false;
    } else {
      els.blockNote.hidden = true;
    }

    if (block.rcle) {
      els.rcleBox.hidden = false;
      els.rcleBox.innerHTML = "";
      var rTitle = document.createElement("h2");
      rTitle.className = "rcle-box__title";
      rTitle.textContent = block.rcle.title;

      var rBody = document.createElement("p");
      rBody.className = "rcle-box__body";
      rBody.textContent = block.rcle.body;

      var label = document.createElement("label");
      label.className = "choice-item";
      label.setAttribute("for", block.rcle.checkboxId);

      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.id = block.rcle.checkboxId;
      cb.checked = Boolean(areaState.rcleAccepted);
      cb.addEventListener("change", function () {
        getActiveAreaState().rcleAccepted = cb.checked;
      });

      var span = document.createElement("span");
      span.textContent = block.rcle.checkboxLabel;

      label.appendChild(cb);
      label.appendChild(span);
      els.rcleBox.appendChild(rTitle);
      els.rcleBox.appendChild(rBody);
      els.rcleBox.appendChild(label);
    } else {
      els.rcleBox.hidden = true;
      els.rcleBox.innerHTML = "";
    }

    els.questionsContainer.innerHTML = "";
    block.questions.forEach(function (q) {
      els.questionsContainer.appendChild(buildQuestionNode(q, area, areaState));
    });

    els.prevStepBtn.disabled = blockIndex === 0;
    els.nextStepLabel.textContent = blockIndex === DATA.BLOCKS.length - 1
      ? "Ir para tarefas com IA"
      : "Avançar";
  }

  function buildQuestionNode(q, area, areaState) {
    if (q.type === "select-course") {
      var wrap = document.createElement("div");
      wrap.className = "question-fieldset";

      var label = document.createElement("label");
      label.className = "field-label";
      label.setAttribute("for", q.id);

      var codeSpan = document.createElement("span");
      codeSpan.className = "question-code mono";
      codeSpan.textContent = q.code;
      label.appendChild(codeSpan);
      label.appendChild(document.createTextNode(q.label));

      var select = document.createElement("select");
      select.id = q.id;
      select.name = q.id;
      select.className = "select-input";

      var placeholderOpt = document.createElement("option");
      placeholderOpt.value = "";
      placeholderOpt.textContent = "Selecione um curso (opcional no protótipo)";
      select.appendChild(placeholderOpt);

      area.courses.forEach(function (courseName) {
        var opt = document.createElement("option");
        opt.value = courseName;
        opt.textContent = courseName;
        select.appendChild(opt);
      });

      select.value = areaState.answers[q.id] || "";
      select.addEventListener("change", function () {
        getActiveAreaState().answers[q.id] = select.value;
      });

      wrap.appendChild(label);
      wrap.appendChild(select);
      if (q.hint) {
        var hint = document.createElement("p");
        hint.className = "field-hint";
        hint.textContent = q.hint;
        wrap.appendChild(hint);
      }
      return wrap;
    }

    var fieldset = document.createElement("fieldset");
    fieldset.className = "question-fieldset";

    var legend = document.createElement("legend");
    legend.className = "question-legend";
    var qCode = document.createElement("span");
    qCode.className = "question-code mono";
    qCode.textContent = q.code;
    legend.appendChild(qCode);
    legend.appendChild(document.createTextNode(q.label));
    fieldset.appendChild(legend);

    if (q.hint) {
      var fsHint = document.createElement("p");
      fsHint.className = "field-hint";
      fsHint.textContent = q.hint;
      fieldset.appendChild(fsHint);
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

      var optSpan = document.createElement("span");
      optSpan.textContent = opt.label;

      itemLabel.appendChild(input);
      itemLabel.appendChild(optSpan);
      list.appendChild(itemLabel);
    });

    fieldset.appendChild(list);
    return fieldset;
  }

  /* ==========================================================================
     Etapa de Tarefas Práticas + Chat Lateral
     ========================================================================== */

  function getActiveTaskObject() {
    var tasks = DATA.getTasksForArea(state.activeAreaId);
    for (var i = 0; i < tasks.length; i++) {
      if (tasks[i].id === state.activeTaskId) return tasks[i];
    }
    return tasks[0];
  }

  function renderTasksStage() {
    var area = DATA.getAreaById(state.activeAreaId);
    var areaState = getActiveAreaState();
    var tasks = DATA.getTasksForArea(state.activeAreaId);
    var task = getActiveTaskObject();
    var counts = getTaskCountMap(areaState);

    els.tasksAreaBadge.textContent = area.name;

    /* Tabs das 4 tarefas */
    els.taskTabs.innerHTML = "";
    tasks.forEach(function (t) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "task-tab-btn";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", t.id === task.id ? "true" : "false");

      var mainTxt = document.createElement("span");
      mainTxt.textContent = t.shortLabel;
      var subTxt = document.createElement("span");
      subTxt.className = "task-tab-sub mono";
      var msgQty = counts[t.id] || 0;
      subTxt.textContent = msgQty + (msgQty === 1 ? " msg IA" : " msgs IA");

      btn.appendChild(mainTxt);
      btn.appendChild(subTxt);
      btn.addEventListener("click", function () {
        state.activeTaskId = t.id;
        renderTasksStage();
      });
      els.taskTabs.appendChild(btn);
    });

    /* Cartão do enunciado */
    els.taskCodeLabel.textContent = task.code;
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
    els.prevTaskBtn.disabled = taskIndex <= 0;
    els.nextTaskLabel.textContent = taskIndex === tasks.length - 1
      ? "Finalizar e ver coleta"
      : "Próxima tarefa";

    renderChatMessages();
    renderChatSuggestions(task);
    updatePromptCountersUI();
    updateTimersUI();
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
      btn.textContent = "Testar prompt " + (idx + 1);
      btn.title = suggestion;
      btn.addEventListener("click", function () {
        els.chatInput.value = suggestion;
        els.chatInput.focus();
      });
      els.chatSuggestions.appendChild(btn);
    });
  }

  function renderChatMessages() {
    var areaState = getActiveAreaState();
    var allLogs = areaState.interactions;
    var visibleLogs = state.chatScope === "task"
      ? allLogs.filter(function (item) { return item.taskId === state.activeTaskId; })
      : allLogs;

    els.chatMessages.innerHTML = "";

    if (visibleLogs.length === 0) {
      var empty = document.createElement("div");
      empty.className = "chat-empty";
      var strong = document.createElement("strong");
      strong.textContent = state.chatScope === "task"
        ? "Nenhuma mensagem enviada nesta tarefa ainda."
        : "Nenhuma interação com a IA nesta área ainda.";
      var p = document.createElement("p");
      p.textContent = "Use o campo abaixo (ou um exemplo rápido) para simular um prompt. A aplicação conta turnos e salva prompt + resposta.";
      empty.appendChild(strong);
      empty.appendChild(p);
      els.chatMessages.appendChild(empty);
      return;
    }

    var lastTaskId = null;
    visibleLogs.forEach(function (entry) {
      if (state.chatScope === "all" && entry.taskId !== lastTaskId) {
        var divider = document.createElement("div");
        divider.className = "chat-task-divider";
        divider.textContent = entry.taskCode + " · " + entry.difficultyLabel;
        els.chatMessages.appendChild(divider);
        lastTaskId = entry.taskId;
      }

      /* Bolha do estudante */
      var userBubble = document.createElement("div");
      userBubble.className = "msg-bubble msg-bubble--user";
      var userMeta = document.createElement("div");
      userMeta.className = "msg-meta";
      userMeta.innerHTML = "<span>Você · Prompt #" + entry.turnInTask + "</span><span class=\"mono\">" + formatDuration(entry.elapsedSeconds) + "</span>";
      var userBody = document.createElement("div");
      userBody.className = "msg-body";
      var userP = document.createElement("p");
      userP.textContent = entry.prompt;
      userBody.appendChild(userP);
      userBubble.appendChild(userMeta);
      userBubble.appendChild(userBody);
      els.chatMessages.appendChild(userBubble);

      /* Bolha da IA simulada */
      var aiBubble = document.createElement("div");
      aiBubble.className = "msg-bubble msg-bubble--ai";
      var aiMeta = document.createElement("div");
      aiMeta.className = "msg-meta";

      var aiLabel = document.createElement("span");
      aiLabel.textContent = "IA (simulação) · " + entry.taskCode;

      var copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "msg-copy-btn";
      copyBtn.textContent = "Copiar";
      copyBtn.addEventListener("click", function () {
        var plain = [entry.aiResponse.lead].concat(entry.aiResponse.bullets, [entry.aiResponse.footnote]).join("\n");
        copyToClipboard(plain, function () {
          copyBtn.textContent = "Copiado";
          setTimeout(function () { copyBtn.textContent = "Copiar"; }, 1800);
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

    var area = DATA.getAreaById(state.activeAreaId);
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
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      areaState.interactions.push(interaction);
      renderTasksStage();
      return;
    }

    /* Renderiza imediatamente o prompt do estudante e exibe indicador breve antes da resposta simulada */
    areaState.interactions.push(Object.assign({}, interaction, {
      aiResponse: {
        lead: "Gerando resposta simulada...",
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
    }, 450);
  }

  /* ==========================================================================
     Drawer Mobile Acessível (< 1024px)
     ========================================================================== */

  var desktopMedia = window.matchMedia("(min-width: 1024px)");

  function openMobileChat() {
    if (desktopMedia.matches) return;
    state.mobileChatOpen = true;
    els.aiChatPanel.classList.add("is-open");
    els.aiChatPanel.setAttribute("role", "dialog");
    els.aiChatPanel.setAttribute("aria-modal", "true");
    els.chatBackdrop.hidden = false;
    els.mobileChatBtn.setAttribute("aria-expanded", "true");

    els.appHeader.inert = true;
    els.tasksColumn.inert = true;
    els.mobileChatBtn.inert = true;

    els.closeChatBtn.focus();
  }

  function closeMobileChat() {
    state.mobileChatOpen = false;
    els.aiChatPanel.classList.remove("is-open");
    els.aiChatPanel.removeAttribute("role");
    els.aiChatPanel.removeAttribute("aria-modal");
    els.chatBackdrop.hidden = true;
    els.mobileChatBtn.setAttribute("aria-expanded", "false");

    els.appHeader.inert = false;
    els.tasksColumn.inert = false;
    els.mobileChatBtn.inert = false;

    if (!desktopMedia.matches && state.currentStep === 5) {
      els.mobileChatBtn.focus();
    }
  }

  desktopMedia.addEventListener("change", function (e) {
    if (e.matches && state.mobileChatOpen) {
      closeMobileChat();
    }
  });

  /* ==========================================================================
     Resumo final e Payload estruturado (Coleta)
     ========================================================================== */

  function buildCollectionPayload() {
    var area = DATA.getAreaById(state.activeAreaId);
    var areaState = getActiveAreaState();
    var tasks = DATA.getTasksForArea(state.activeAreaId);
    var counts = getTaskCountMap(areaState);
    var tasksWithAi = 0;
    var answeredTasks = 0;

    tasks.forEach(function (t) {
      if ((counts[t.id] || 0) > 0) tasksWithAi += 1;
      if ((areaState.taskAnswers[t.id] || "").trim().length > 0) answeredTasks += 1;
    });

    return {
      prototypeVersion: "1.0",
      sessionStartedAt: state.sessionStartedAt,
      exportedAt: new Date().toISOString(),
      activeArea: {
        id: area.id,
        name: area.name
      },
      timing: {
        totalElapsedSeconds: state.globalElapsedSeconds,
        totalFormatted: formatDuration(state.globalElapsedSeconds),
        byStepSeconds: {
          bloco0_perfil: state.stepTimeSeconds[0],
          bloco1_uso: state.stepTimeSeconds[1],
          bloco2_glat: state.stepTimeSeconds[2],
          bloco3_percepcoes: state.stepTimeSeconds[3],
          bloco4_etica: state.stepTimeSeconds[4],
          bloco5_tarefas: state.stepTimeSeconds[5]
        },
        byTaskSeconds: Object.assign({}, areaState.taskTimeSeconds)
      },
      dependencyMetrics: {
        totalPromptsSent: areaState.interactions.length,
        promptsByTask: counts,
        tasksUsingAiCount: tasksWithAi,
        tasksAnsweredCount: answeredTasks,
        averagePromptsPerTask: Number((areaState.interactions.length / tasks.length).toFixed(2))
      },
      questionnaire: {
        rcleAccepted: areaState.rcleAccepted,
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
          aiResponseText: [entry.aiResponse.lead].concat(entry.aiResponse.bullets, [entry.aiResponse.footnote]).join(" ")
        };
      })
    };
  }

  function renderSummaryStage() {
    var payload = buildCollectionPayload();
    var area = DATA.getAreaById(state.activeAreaId);
    els.summaryAreaBadge.textContent = area.name;

    var kpis = [
      { label: "Tempo total", value: payload.timing.totalFormatted },
      { label: "Mensagens à IA", value: String(payload.dependencyMetrics.totalPromptsSent) },
      { label: "Tarefas com IA", value: payload.dependencyMetrics.tasksUsingAiCount + " / 4" },
      { label: "Respostas finais", value: payload.dependencyMetrics.tasksAnsweredCount + " / 4" }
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
      empty.textContent = "Nenhum prompt foi enviado à IA nesta área (indicador de uso autônomo / sem dependência de chat).";
      els.summaryInteractionsList.appendChild(empty);
    } else {
      payload.aiInteractions.forEach(function (item) {
        var card = document.createElement("div");
        card.className = "log-card";
        card.innerHTML =
          "<div class=\"log-card__head\">" +
            "<span><strong>" + item.taskId.toUpperCase() + "</strong> · Prompt #" + item.turnInTask + " (global #" + item.turnGlobal + ")</span>" +
            "<span class=\"mono\">" + formatDuration(item.elapsedSeconds) + "</span>" +
          "</div>" +
          "<p><strong>Prompt:</strong> " + escapeHtml(item.prompt) + "</p>" +
          "<p><strong>Resposta IA:</strong> " + escapeHtml(item.aiResponseText) + "</p>";
        els.summaryInteractionsList.appendChild(card);
      });
    }
  }

  function openTelemetryDialog() {
    var payload = buildCollectionPayload();
    els.dialogMetrics.innerHTML =
      "<div class=\"kpi-card\"><span class=\"kpi-card__label\">Área ativa</span><span class=\"kpi-card__value\" style=\"font-size:1.05rem\">" + escapeHtml(payload.activeArea.name) + "</span></div>" +
      "<div class=\"kpi-card\"><span class=\"kpi-card__label\">Tempo total</span><span class=\"kpi-card__value mono\" style=\"font-size:1.15rem\">" + payload.timing.totalFormatted + "</span></div>" +
      "<div class=\"kpi-card\"><span class=\"kpi-card__label\">Prompts à IA</span><span class=\"kpi-card__value mono\" style=\"font-size:1.15rem\">" + payload.dependencyMetrics.totalPromptsSent + "</span></div>";

    els.telemetryJsonPreview.textContent = JSON.stringify(payload, null, 2);
    els.telemetryDialog.showModal();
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
     Eventos iniciais
     ========================================================================== */

  els.areaButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setArea(btn.dataset.areaBtn);
    });
  });

  els.prevStepBtn.addEventListener("click", function () {
    if (state.currentStep > 0) goToStep(state.currentStep - 1);
  });

  els.nextStepBtn.addEventListener("click", function () {
    if (state.currentStep < 5) goToStep(state.currentStep + 1);
  });

  els.prevTaskBtn.addEventListener("click", function () {
    var tasks = DATA.getTasksForArea(state.activeAreaId);
    var idx = tasks.findIndex(function (t) { return t.id === state.activeTaskId; });
    if (idx > 0) {
      state.activeTaskId = tasks[idx - 1].id;
      renderTasksStage();
    }
  });

  els.nextTaskBtn.addEventListener("click", function () {
    var tasks = DATA.getTasksForArea(state.activeAreaId);
    var idx = tasks.findIndex(function (t) { return t.id === state.activeTaskId; });
    if (idx < tasks.length - 1) {
      state.activeTaskId = tasks[idx + 1].id;
      renderTasksStage();
    } else {
      goToStep(6);
    }
  });

  els.taskAnswerInput.addEventListener("input", function () {
    var val = els.taskAnswerInput.value;
    getActiveAreaState().taskAnswers[state.activeTaskId] = val;
    updateAnswerWordCount(val);
    els.answerSaveStatus.textContent = "Salvo localmente";
  });

  /* Toggle de escopo do chat lateral (Esta tarefa vs Chat único) */
  els.scopeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.chatScope = btn.dataset.chatScope;
      els.scopeButtons.forEach(function (b) {
        b.setAttribute("aria-pressed", b.dataset.chatScope === state.chatScope ? "true" : "false");
      });
      renderChatMessages();
    });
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

  /* Mobile drawer triggers */
  els.mobileChatBtn.addEventListener("click", openMobileChat);
  els.closeChatBtn.addEventListener("click", closeMobileChat);
  els.chatBackdrop.addEventListener("click", closeMobileChat);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && state.mobileChatOpen) {
      closeMobileChat();
    }
  });

  /* Telemetria Dialog & Summary Actions */
  els.openTelemetryBtn.addEventListener("click", openTelemetryDialog);
  els.closeTelemetryBtn.addEventListener("click", function () {
    els.telemetryDialog.close();
  });
  els.telemetryDialog.addEventListener("click", function (event) {
    if (event.target === els.telemetryDialog) els.telemetryDialog.close();
  });

  els.dialogCopyJsonBtn.addEventListener("click", function () {
    var json = JSON.stringify(buildCollectionPayload(), null, 2);
    copyToClipboard(json, function () {
      els.dialogCopyJsonBtn.textContent = "Copiado!";
      setTimeout(function () { els.dialogCopyJsonBtn.textContent = "Copiar JSON"; }, 1800);
    });
  });

  els.backToTasksBtn.addEventListener("click", function () {
    goToStep(5);
  });

  els.copyJsonBtn.addEventListener("click", function () {
    var json = JSON.stringify(buildCollectionPayload(), null, 2);
    copyToClipboard(json, function () {
      els.summaryCopyFeedback.textContent = "JSON copiado para a área de transferência.";
    });
  });

  els.downloadJsonBtn.addEventListener("click", function () {
    var payload = buildCollectionPayload();
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "coleta-ic-" + payload.activeArea.id + ".json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    els.summaryCopyFeedback.textContent = "Arquivo JSON baixado com os registros desta sessão.";
  });

  /* Inicialização */
  setArea("agrarias");
})(window);
