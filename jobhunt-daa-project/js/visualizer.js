/**
 * JOBHUNT - DAA Visualizer Controller
 * Controls step-by-step interactive animations, pointers (L/M/H),
 * line-by-line pseudocode execution, race mode, and comparison charts.
 */

class DAAVisualizer {
  constructor() {
    this.linearState = {
      result: null,
      currentStep: 0,
      isPlaying: false,
      timer: null,
      speed: 600,
      target: ""
    };

    this.binaryState = {
      result: null,
      currentStep: 0,
      isPlaying: false,
      timer: null,
      speed: 700,
      target: ""
    };

    this.raceState = {
      linearStep: 0,
      binaryStep: 0,
      isPlaying: false,
      timer: null,
      speed: 500
    };

    this.currentMode = "linear"; // 'linear', 'binary', 'compare'
  }

  init() {
    this.renderPseudocodeBlocks();
    this.setupVisualizerControls();
    this.loadInitialPresets();
    this.renderGrowthChart();
  }

  // Render static pseudocode with line numbers
  renderPseudocodeBlocks() {
    const linCodeEl = document.getElementById("linear-pseudocode");
    if (linCodeEl) {
      linCodeEl.innerHTML = DAA_Algorithms.linearSearchPseudocode
        .map((line, idx) => `<div class="code-line" id="lin-line-${idx}"><span class="line-num">${idx + 1}</span><span class="code-text">${this.escapeHtml(line)}</span></div>`)
        .join("");
    }

    const binCodeEl = document.getElementById("binary-pseudocode");
    if (binCodeEl) {
      binCodeEl.innerHTML = DAA_Algorithms.binarySearchPseudocode
        .map((line, idx) => `<div class="code-line" id="bin-line-${idx}"><span class="line-num">${idx + 1}</span><span class="code-text">${this.escapeHtml(line)}</span></div>`)
        .join("");
    }
  }

  escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // Set up preset buttons and user inputs
  loadInitialPresets() {
    const defaultLinearTarget = "Data Scientist (NLP & LLMs)";
    const defaultBinaryTarget = "Software Development Engineer - I (SDE-1)";

    const linInput = document.getElementById("linear-search-input");
    if (linInput) linInput.value = defaultLinearTarget;

    const binInput = document.getElementById("binary-search-input");
    if (binInput) binInput.value = defaultBinaryTarget;

    const cmpInput = document.getElementById("compare-search-input");
    if (cmpInput) cmpInput.value = defaultBinaryTarget;

    this.initLinearSearch(defaultLinearTarget);
    this.initBinarySearch(defaultBinaryTarget);
    this.runAlgorithmComparison(defaultBinaryTarget);
  }

  setupVisualizerControls() {
    // Mode Switcher Tabs
    const tabs = document.querySelectorAll(".algo-tab-btn");
    tabs.forEach(tab => {
      tab.addEventListener("click", () => {
        tabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        const mode = tab.dataset.algo;
        this.switchMode(mode);
      });
    });

    // Linear Search Controls
    document.getElementById("btn-lin-play")?.addEventListener("click", () => this.toggleLinearPlay());
    document.getElementById("btn-lin-next")?.addEventListener("click", () => this.stepLinearForward());
    document.getElementById("btn-lin-prev")?.addEventListener("click", () => this.stepLinearBackward());
    document.getElementById("btn-lin-reset")?.addEventListener("click", () => this.resetLinear());
    document.getElementById("linear-speed-slider")?.addEventListener("input", (e) => {
      this.linearState.speed = parseInt(e.target.value, 10);
      document.getElementById("linear-speed-val").innerText = `${this.linearState.speed}ms`;
      if (this.linearState.isPlaying) {
        this.pauseLinear();
        this.playLinear();
      }
    });

    document.getElementById("btn-lin-start-search")?.addEventListener("click", () => {
      const query = document.getElementById("linear-search-input").value;
      if (query.trim()) {
        this.initLinearSearch(query.trim());
      }
    });

    // Binary Search Controls
    document.getElementById("btn-bin-play")?.addEventListener("click", () => this.toggleBinaryPlay());
    document.getElementById("btn-bin-next")?.addEventListener("click", () => this.stepBinaryForward());
    document.getElementById("btn-bin-prev")?.addEventListener("click", () => this.stepBinaryBackward());
    document.getElementById("btn-bin-reset")?.addEventListener("click", () => this.resetBinary());
    document.getElementById("binary-speed-slider")?.addEventListener("input", (e) => {
      this.binaryState.speed = parseInt(e.target.value, 10);
      document.getElementById("binary-speed-val").innerText = `${this.binaryState.speed}ms`;
      if (this.binaryState.isPlaying) {
        this.pauseBinary();
        this.playBinary();
      }
    });

    document.getElementById("btn-bin-start-search")?.addEventListener("click", () => {
      const query = document.getElementById("binary-search-input").value;
      if (query.trim()) {
        this.initBinarySearch(query.trim());
      }
    });

    // Compare Controls
    document.getElementById("btn-run-comparison")?.addEventListener("click", () => {
      const query = document.getElementById("compare-search-input").value;
      if (query.trim()) {
        this.runAlgorithmComparison(query.trim());
      }
    });

    document.getElementById("btn-race-play")?.addEventListener("click", () => this.toggleRacePlay());
    document.getElementById("btn-race-reset")?.addEventListener("click", () => this.resetRace());

    // Presets for Linear
    this.attachPresetListeners("linear");
    this.attachPresetListeners("binary");
    this.attachPresetListeners("compare");
  }

  attachPresetListeners(section) {
    const container = document.getElementById(`${section}-presets`);
    if (!container) return;

    container.addEventListener("click", (e) => {
      const btn = e.target.closest(".preset-chip");
      if (!btn) return;

      const type = btn.dataset.preset;
      let target = "";
      const jobs = section === "binary" ? DatasetUtils.getSortedByTitle() : DatasetUtils.getAll();

      if (type === "best") {
        target = section === "binary" 
          ? jobs[Math.floor(jobs.length / 2)].title // mid element is best case for binary
          : jobs[0].title; // first element is best case for linear
      } else if (type === "worst") {
        target = section === "binary"
          ? jobs[0].title // leaf element
          : jobs[jobs.length - 1].title; // last element
      } else if (type === "notfound") {
        target = "Quantum Cryptography Lead";
      } else if (type === "random") {
        const randIdx = Math.floor(Math.random() * jobs.length);
        target = jobs[randIdx].title;
      }

      const input = document.getElementById(`${section}-search-input`);
      if (input) input.value = target;

      if (section === "linear") this.initLinearSearch(target);
      else if (section === "binary") this.initBinarySearch(target);
      else if (section === "compare") this.runAlgorithmComparison(target);
    });
  }

  switchMode(mode) {
    this.currentMode = mode;
    this.pauseLinear();
    this.pauseBinary();
    this.pauseRace();

    document.querySelectorAll(".algo-section").forEach(sec => sec.classList.remove("active-section"));
    const activeSec = document.getElementById(`section-${mode}`);
    if (activeSec) activeSec.classList.add("active-section");
  }

  /* ==============================================================
     LINEAR SEARCH VISUALIZER LOGIC
  ============================================================== */
  initLinearSearch(targetTitle) {
    this.pauseLinear();
    this.linearState.target = targetTitle;
    const jobs = DatasetUtils.getAll();
    this.linearState.result = DAA_Algorithms.generateLinearSearchSteps(jobs, targetTitle);
    this.linearState.currentStep = 0;

    // Render dataset items in container
    const container = document.getElementById("linear-items-grid");
    if (container) {
      container.innerHTML = jobs.map((job, idx) => `
        <div class="algo-node" id="lin-node-${idx}" data-index="${idx}">
          <div class="node-idx-badge">#${idx}</div>
          <div class="node-avatar" style="background:${job.companyColor}">${job.companyLogo}</div>
          <div class="node-info">
            <div class="node-title" title="${job.title}">${job.title}</div>
            <div class="node-sub">${job.company} • ${job.salaryDisplay}</div>
          </div>
          <div class="node-status-tag" id="lin-tag-${idx}">Waiting</div>
        </div>
      `).join("");
    }

    this.renderLinearStep(0);
  }

  renderLinearStep(stepIndex) {
    const steps = this.linearState.result?.steps;
    if (!steps || stepIndex < 0 || stepIndex >= steps.length) return;

    this.linearState.currentStep = stepIndex;
    const step = steps[stepIndex];

    // Update Counter Badges
    document.getElementById("lin-stat-comparisons").innerText = step.comparisons;
    document.getElementById("lin-stat-current-idx").innerText = step.currentIndex >= 0 ? `#${step.currentIndex}` : "—";
    document.getElementById("lin-stat-step-num").innerText = `${stepIndex + 1} / ${steps.length}`;
    document.getElementById("lin-stat-remaining").innerText = step.currentIndex >= 0 
      ? Math.max(0, this.linearState.result.datasetSize - step.currentIndex - 1)
      : this.linearState.result.datasetSize;

    // Update Live Status Log
    const logEl = document.getElementById("linear-log-message");
    if (logEl) {
      logEl.innerHTML = `<span class="log-badge ${step.phase}">Step ${step.stepNumber}</span> ${step.statusText}`;
    }

    // Progress Bar
    const progressPercent = Math.round(((stepIndex + 1) / steps.length) * 100);
    const progBar = document.getElementById("lin-progress-bar");
    if (progBar) progBar.style.width = `${progressPercent}%`;

    // Highlight active code line
    document.querySelectorAll("#linear-pseudocode .code-line").forEach(el => el.classList.remove("active-code-line"));
    if (step.codeLine) {
      document.getElementById(`lin-line-${step.codeLine}`)?.classList.add("active-code-line");
    }

    // Update Array Node Highlights
    const jobs = DatasetUtils.getAll();
    for (let i = 0; i < jobs.length; i++) {
      const node = document.getElementById(`lin-node-${i}`);
      const tag = document.getElementById(`lin-tag-${i}`);
      if (!node || !tag) continue;

      // Reset states
      node.className = "algo-node";
      tag.className = "node-status-tag";

      if (i === step.currentIndex) {
        if (step.phase === "match") {
          node.classList.add("node-match");
          tag.innerText = "MATCH!";
          tag.classList.add("tag-match");
          // Smooth scroll to match
          node.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } else {
          node.classList.add("node-checking");
          tag.innerText = "Comparing...";
          tag.classList.add("tag-checking");
          node.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      } else if (step.visitedIndices.includes(i)) {
        node.classList.add("node-mismatch");
        tag.innerText = "Mismatch";
        tag.classList.add("tag-mismatch");
      } else {
        node.classList.add("node-unvisited");
        tag.innerText = "Unchecked";
      }
    }
  }

  toggleLinearPlay() {
    if (this.linearState.isPlaying) {
      this.pauseLinear();
    } else {
      this.playLinear();
    }
  }

  playLinear() {
    const steps = this.linearState.result?.steps;
    if (!steps) return;

    if (this.linearState.currentStep >= steps.length - 1) {
      this.linearState.currentStep = 0;
    }

    this.linearState.isPlaying = true;
    const playBtn = document.getElementById("btn-lin-play");
    if (playBtn) playBtn.innerHTML = `<span>⏸ Pause</span>`;

    this.linearState.timer = setInterval(() => {
      if (this.linearState.currentStep < steps.length - 1) {
        this.stepLinearForward();
      } else {
        this.pauseLinear();
      }
    }, this.linearState.speed);
  }

  pauseLinear() {
    this.linearState.isPlaying = false;
    clearInterval(this.linearState.timer);
    const playBtn = document.getElementById("btn-lin-play");
    if (playBtn) playBtn.innerHTML = `<span>▶ Play</span>`;
  }

  stepLinearForward() {
    const steps = this.linearState.result?.steps;
    if (!steps) return;
    if (this.linearState.currentStep < steps.length - 1) {
      this.renderLinearStep(this.linearState.currentStep + 1);
    }
  }

  stepLinearBackward() {
    if (this.linearState.currentStep > 0) {
      this.renderLinearStep(this.linearState.currentStep - 1);
    }
  }

  resetLinear() {
    this.pauseLinear();
    this.renderLinearStep(0);
  }

  /* ==============================================================
     BINARY SEARCH VISUALIZER LOGIC
  ============================================================== */
  initBinarySearch(targetTitle) {
    this.pauseBinary();
    this.binaryState.target = targetTitle;
    const sortedJobs = DatasetUtils.getSortedByTitle();
    this.binaryState.result = DAA_Algorithms.generateBinarySearchSteps(sortedJobs, targetTitle);
    this.binaryState.currentStep = 0;

    // Render sorted dataset items with Low/Mid/High pointers
    const container = document.getElementById("binary-items-grid");
    if (container) {
      container.innerHTML = sortedJobs.map((job, idx) => `
        <div class="algo-node" id="bin-node-${idx}" data-index="${idx}">
          <div class="node-idx-badge">#${idx}</div>
          <div class="pointer-badge-container" id="bin-pointer-${idx}"></div>
          <div class="node-avatar" style="background:${job.companyColor}">${job.companyLogo}</div>
          <div class="node-info">
            <div class="node-title" title="${job.title}">${job.title}</div>
            <div class="node-sub">${job.company} • ${job.salaryDisplay}</div>
          </div>
          <div class="node-status-tag" id="bin-tag-${idx}">Waiting</div>
        </div>
      `).join("");
    }

    this.renderBinaryStep(0);
  }

  renderBinaryStep(stepIndex) {
    const steps = this.binaryState.result?.steps;
    if (!steps || stepIndex < 0 || stepIndex >= steps.length) return;

    this.binaryState.currentStep = stepIndex;
    const step = steps[stepIndex];

    // Update Counter Badges
    document.getElementById("bin-stat-comparisons").innerText = step.comparisons;
    document.getElementById("bin-stat-low").innerText = step.low >= 0 ? `#${step.low}` : "—";
    document.getElementById("bin-stat-mid").innerText = step.mid >= 0 ? `#${step.mid}` : "—";
    document.getElementById("bin-stat-high").innerText = step.high >= 0 ? `#${step.high}` : "—";
    document.getElementById("bin-stat-step-num").innerText = `${stepIndex + 1} / ${steps.length}`;

    // Calculate Search Space Remaining
    const spaceRemaining = (step.low <= step.high && step.low >= 0) ? (step.high - step.low + 1) : 0;
    document.getElementById("bin-stat-remaining").innerText = `${spaceRemaining} items`;

    // Update Live Status Log
    const logEl = document.getElementById("binary-log-message");
    if (logEl) {
      logEl.innerHTML = `<span class="log-badge ${step.phase}">Step ${step.stepNumber}</span> ${step.statusText}`;
    }

    // Progress Bar
    const progressPercent = Math.round(((stepIndex + 1) / steps.length) * 100);
    const progBar = document.getElementById("bin-progress-bar");
    if (progBar) progBar.style.width = `${progressPercent}%`;

    // Highlight active code line
    document.querySelectorAll("#binary-pseudocode .code-line").forEach(el => el.classList.remove("active-code-line"));
    if (step.codeLine) {
      document.getElementById(`bin-line-${step.codeLine}`)?.classList.add("active-code-line");
    }

    // Update Array Node Highlights and Pointers
    const sortedJobs = DatasetUtils.getSortedByTitle();
    for (let i = 0; i < sortedJobs.length; i++) {
      const node = document.getElementById(`bin-node-${i}`);
      const tag = document.getElementById(`bin-tag-${i}`);
      const ptrContainer = document.getElementById(`bin-pointer-${i}`);
      if (!node || !tag || !ptrContainer) continue;

      // Reset
      node.className = "algo-node";
      tag.className = "node-status-tag";
      ptrContainer.innerHTML = "";

      // Check pointers
      const pointers = [];
      if (i === step.low && step.low <= step.high) pointers.push(`<span class="ptr-badge ptr-low">Low</span>`);
      if (i === step.mid) pointers.push(`<span class="ptr-badge ptr-mid">Mid</span>`);
      if (i === step.high && step.low <= step.high) pointers.push(`<span class="ptr-badge ptr-high">High</span>`);
      ptrContainer.innerHTML = pointers.join(" ");

      if (i === step.mid) {
        if (step.phase === "match") {
          node.classList.add("node-match");
          tag.innerText = "MATCH FOUND!";
          tag.classList.add("tag-match");
          node.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } else {
          node.classList.add("node-checking");
          tag.innerText = "Mid Element";
          tag.classList.add("tag-checking");
          node.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      } else if (step.eliminatedIndices.includes(i)) {
        node.classList.add("node-eliminated");
        tag.innerText = "Discarded";
        tag.classList.add("tag-eliminated");
      } else if (i >= step.low && i <= step.high) {
        node.classList.add("node-active-range");
        tag.innerText = "Active Window";
        tag.classList.add("tag-active");
      }
    }
  }

  toggleBinaryPlay() {
    if (this.binaryState.isPlaying) {
      this.pauseBinary();
    } else {
      this.playBinary();
    }
  }

  playBinary() {
    const steps = this.binaryState.result?.steps;
    if (!steps) return;

    if (this.binaryState.currentStep >= steps.length - 1) {
      this.binaryState.currentStep = 0;
    }

    this.binaryState.isPlaying = true;
    const playBtn = document.getElementById("btn-bin-play");
    if (playBtn) playBtn.innerHTML = `<span>⏸ Pause</span>`;

    this.binaryState.timer = setInterval(() => {
      if (this.binaryState.currentStep < steps.length - 1) {
        this.stepBinaryForward();
      } else {
        this.pauseBinary();
      }
    }, this.binaryState.speed);
  }

  pauseBinary() {
    this.binaryState.isPlaying = false;
    clearInterval(this.binaryState.timer);
    const playBtn = document.getElementById("btn-bin-play");
    if (playBtn) playBtn.innerHTML = `<span>▶ Play</span>`;
  }

  stepBinaryForward() {
    const steps = this.binaryState.result?.steps;
    if (!steps) return;
    if (this.binaryState.currentStep < steps.length - 1) {
      this.renderBinaryStep(this.binaryState.currentStep + 1);
    }
  }

  stepBinaryBackward() {
    if (this.binaryState.currentStep > 0) {
      this.renderBinaryStep(this.binaryState.currentStep - 1);
    }
  }

  resetBinary() {
    this.pauseBinary();
    this.renderBinaryStep(0);
  }

  /* ==============================================================
     ALGORITHM COMPARISON & RACE LOGIC
  ============================================================== */
  runAlgorithmComparison(targetTitle) {
    this.pauseRace();
    const unsortedJobs = DatasetUtils.getAll();
    const sortedJobs = DatasetUtils.getSortedByTitle();

    const comparison = DAA_Algorithms.compareAlgorithms(unsortedJobs, sortedJobs, targetTitle);

    // Update Comparison Metrics Board
    document.getElementById("cmp-target-title").innerText = `"${targetTitle}"`;
    document.getElementById("cmp-linear-comparisons").innerText = comparison.linear.comparisons;
    document.getElementById("cmp-binary-comparisons").innerText = comparison.binary.comparisons;
    document.getElementById("cmp-linear-time").innerText = `${comparison.linear.timeMs} ms`;
    document.getElementById("cmp-binary-time").innerText = `${comparison.binary.timeMs} ms`;
    document.getElementById("cmp-efficiency-badge").innerText = comparison.comparisonRatio;
    document.getElementById("cmp-reduction-badge").innerText = comparison.comparisonReduction;
    document.getElementById("cmp-verdict-text").innerText = comparison.verdict;

    // Render Comparative Bar Chart
    this.renderComparisonBars(comparison.linear.comparisons, comparison.binary.comparisons);

    // Initialize Race View
    this.initRaceView(unsortedJobs, sortedJobs, targetTitle);
  }

  initRaceView(unsortedJobs, sortedJobs, targetTitle) {
    this.raceLinearResult = DAA_Algorithms.generateLinearSearchSteps(unsortedJobs, targetTitle);
    this.raceBinaryResult = DAA_Algorithms.generateBinarySearchSteps(sortedJobs, targetTitle);

    this.raceState.linearStep = 0;
    this.raceState.binaryStep = 0;

    // Render Mini Grids for race
    const linRaceGrid = document.getElementById("race-linear-grid");
    if (linRaceGrid) {
      linRaceGrid.innerHTML = unsortedJobs.map((j, i) => `
        <div class="mini-node" id="race-lin-cell-${i}" title="#${i}: ${j.title}">#${i}</div>
      `).join("");
    }

    const binRaceGrid = document.getElementById("race-binary-grid");
    if (binRaceGrid) {
      binRaceGrid.innerHTML = sortedJobs.map((j, i) => `
        <div class="mini-node" id="race-bin-cell-${i}" title="#${i}: ${j.title}">#${i}</div>
      `).join("");
    }

    this.renderRaceStep();
  }

  renderRaceStep() {
    const linSteps = this.raceLinearResult?.steps || [];
    const binSteps = this.raceBinaryResult?.steps || [];

    const curLin = linSteps[this.raceState.linearStep] || linSteps[linSteps.length - 1];
    const curBin = binSteps[this.raceState.binaryStep] || binSteps[binSteps.length - 1];

    // Update linear race indicators
    document.getElementById("race-lin-comp-val").innerText = curLin.comparisons;
    document.getElementById("race-lin-status-val").innerText = curLin.phase === "match" ? "Match Found! ✅" : `Inspecting #${curLin.currentIndex}`;

    const unsortedJobs = DatasetUtils.getAll();
    for (let i = 0; i < unsortedJobs.length; i++) {
      const cell = document.getElementById(`race-lin-cell-${i}`);
      if (!cell) continue;
      cell.className = "mini-node";
      if (i === curLin.currentIndex) {
        cell.classList.add(curLin.phase === "match" ? "mini-match" : "mini-checking");
      } else if (curLin.visitedIndices?.includes(i)) {
        cell.classList.add("mini-mismatch");
      }
    }

    // Update binary race indicators
    document.getElementById("race-bin-comp-val").innerText = curBin.comparisons;
    document.getElementById("race-bin-status-val").innerText = curBin.phase === "match" ? "Match Found! ✅" : `Mid #${curBin.mid} [${curBin.low}..${curBin.high}]`;

    const sortedJobs = DatasetUtils.getSortedByTitle();
    for (let i = 0; i < sortedJobs.length; i++) {
      const cell = document.getElementById(`race-bin-cell-${i}`);
      if (!cell) continue;
      cell.className = "mini-node";
      if (i === curBin.mid) {
        cell.classList.add(curBin.phase === "match" ? "mini-match" : "mini-checking");
      } else if (curBin.eliminatedIndices?.includes(i)) {
        cell.classList.add("mini-eliminated");
      } else if (i >= curBin.low && i <= curBin.high) {
        cell.classList.add("mini-active");
      }
    }
  }

  toggleRacePlay() {
    if (this.raceState.isPlaying) {
      this.pauseRace();
    } else {
      this.playRace();
    }
  }

  playRace() {
    const linSteps = this.raceLinearResult?.steps || [];
    const binSteps = this.raceBinaryResult?.steps || [];

    if (this.raceState.linearStep >= linSteps.length - 1 && this.raceState.binaryStep >= binSteps.length - 1) {
      this.raceState.linearStep = 0;
      this.raceState.binaryStep = 0;
    }

    this.raceState.isPlaying = true;
    const playBtn = document.getElementById("btn-race-play");
    if (playBtn) playBtn.innerHTML = `<span>⏸ Pause Race</span>`;

    this.raceState.timer = setInterval(() => {
      let moved = false;
      if (this.raceState.linearStep < linSteps.length - 1) {
        this.raceState.linearStep++;
        moved = true;
      }
      if (this.raceState.binaryStep < binSteps.length - 1) {
        this.raceState.binaryStep++;
        moved = true;
      }

      this.renderRaceStep();

      if (!moved) {
        this.pauseRace();
      }
    }, this.raceState.speed);
  }

  pauseRace() {
    this.raceState.isPlaying = false;
    clearInterval(this.raceState.timer);
    const playBtn = document.getElementById("btn-race-play");
    if (playBtn) playBtn.innerHTML = `<span>🏁 Start Dual Race</span>`;
  }

  resetRace() {
    this.pauseRace();
    this.raceState.linearStep = 0;
    this.raceState.binaryStep = 0;
    this.renderRaceStep();
  }

  // Render Visual Bar Comparison Chart (Pure SVG for 100% reliability)
  renderComparisonBars(linearComps, binaryComps) {
    const maxVal = Math.max(linearComps, binaryComps, 10);
    const linPercent = Math.round((linearComps / maxVal) * 100);
    const binPercent = Math.max(8, Math.round((binaryComps / maxVal) * 100));

    const chartEl = document.getElementById("comparison-bar-visual");
    if (!chartEl) return;

    chartEl.innerHTML = `
      <div class="cmp-bar-group">
        <div class="cmp-bar-header">
          <span class="cmp-bar-title"><span class="dot-indicator dot-linear"></span> Linear Search (O(n))</span>
          <span class="cmp-bar-count">${linearComps} Comparisons</span>
        </div>
        <div class="cmp-bar-track">
          <div class="cmp-bar-fill bar-linear" style="width: ${linPercent}%"></div>
        </div>
      </div>

      <div class="cmp-bar-group">
        <div class="cmp-bar-header">
          <span class="cmp-bar-title"><span class="dot-indicator dot-binary"></span> Binary Search (O(log n))</span>
          <span class="cmp-bar-count">${binaryComps} Comparisons</span>
        </div>
        <div class="cmp-bar-track">
          <div class="cmp-bar-fill bar-binary" style="width: ${binPercent}%"></div>
        </div>
      </div>
    `;
  }

  // Render Asymptotic Growth Table / Chart
  renderGrowthChart() {
    const growthData = DAA_Algorithms.getAsymptoticGrowthData();
    const tableBody = document.getElementById("growth-table-body");
    if (tableBody) {
      tableBody.innerHTML = growthData.map(row => {
        const ratio = (row.linearWorst / row.binaryWorst).toFixed(1);
        return `
          <tr>
            <td><strong>${row.n.toLocaleString()}</strong></td>
            <td>${row.linearAverage.toLocaleString()}</td>
            <td class="text-linear"><strong>${row.linearWorst.toLocaleString()}</strong></td>
            <td>${row.binaryAverage}</td>
            <td class="text-binary"><strong>${row.binaryWorst}</strong></td>
            <td><span class="badge-growth-win">${ratio}x faster</span></td>
          </tr>
        `;
      }).join("");
    }
  }
}

// Global visualizer instance
const visualizer = new DAAVisualizer();
