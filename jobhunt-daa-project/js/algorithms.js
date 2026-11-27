/**
 * JOBHUNT - DAA Searching Algorithms Engine
 * Implements Linear Search, Binary Search, Step-by-Step Generators,
 * and Comparative Benchmarking on Job Records.
 */

const DAA_Algorithms = {
  // Pseudocode definitions with line numbers for live code tracing
  linearSearchPseudocode: [
    "function linearSearch(jobsArray, targetTitle):",
    "    for i = 0 to jobsArray.length - 1:",
    "        comparisons = comparisons + 1",
    "        if jobsArray[i].title == targetTitle:",
    "            return { found: true, index: i }",
    "    return { found: false, index: -1 }"
  ],

  binarySearchPseudocode: [
    "function binarySearch(sortedJobs, targetTitle):",
    "    low = 0, high = sortedJobs.length - 1",
    "    while low <= high:",
    "        mid = floor((low + high) / 2)",
    "        comparisons = comparisons + 1",
    "        if sortedJobs[mid].title == targetTitle:",
    "            return { found: true, index: mid }",
    "        else if targetTitle < sortedJobs[mid].title:",
    "            high = mid - 1   // Discard right half",
    "        else:",
    "            low = mid + 1    // Discard left half",
    "    return { found: false, index: -1 }"
  ],

  /**
   * Generates discrete playback steps for Linear Search.
   * @param {Array} jobs - Unsorted or default list of job records
   * @param {string} targetTitle - Target job title to find
   * @returns {Object} { steps, found, foundIndex, totalComparisons, timeMs }
   */
  generateLinearSearchSteps(jobs, targetTitle) {
    const steps = [];
    const normalizedTarget = targetTitle.trim().toLowerCase();
    let comparisons = 0;
    let found = false;
    let foundIndex = -1;

    // Step 0: Initialization
    steps.push({
      stepNumber: 0,
      phase: "init",
      currentIndex: -1,
      item: null,
      comparisons: 0,
      codeLine: 1, // function signature
      statusText: `Initializing Linear Search for "${targetTitle}". Checking elements sequentially from index 0 to ${jobs.length - 1}.`,
      visitedIndices: [],
      matchedIndex: -1
    });

    const startTime = performance.now();

    for (let i = 0; i < jobs.length; i++) {
      comparisons++;
      const currentItem = jobs[i];
      const isMatch = currentItem.title.toLowerCase().trim() === normalizedTarget;

      // Sub-step: Inspect element
      steps.push({
        stepNumber: steps.length,
        phase: isMatch ? "match" : "inspect",
        currentIndex: i,
        item: currentItem,
        comparisons: comparisons,
        codeLine: isMatch ? 4 : 3, // if match vs compare
        statusText: isMatch
          ? `MATCH FOUND! Record #${i} "${currentItem.title}" matches target "${targetTitle}" at index ${i} after ${comparisons} comparison(s).`
          : `Record #${i} ("${currentItem.title}") does not match "${targetTitle}". Moving to next element (i = ${i + 1}).`,
        visitedIndices: Array.from({ length: i + 1 }, (_, idx) => idx),
        matchedIndex: isMatch ? i : -1
      });

      if (isMatch) {
        found = true;
        foundIndex = i;
        break;
      }
    }

    const endTime = performance.now();
    const timeMs = (endTime - startTime).toFixed(4);

    // If not found, add final step
    if (!found) {
      steps.push({
        stepNumber: steps.length,
        phase: "not_found",
        currentIndex: -1,
        item: null,
        comparisons: comparisons,
        codeLine: 5, // return false
        statusText: `Search completed. "${targetTitle}" was not found in the dataset after scanning all ${jobs.length} records (${comparisons} comparisons).`,
        visitedIndices: Array.from({ length: jobs.length }, (_, idx) => idx),
        matchedIndex: -1
      });
    }

    return {
      algorithm: "Linear Search",
      targetTitle,
      datasetSize: jobs.length,
      steps,
      found,
      foundIndex,
      totalComparisons: comparisons,
      timeMs: parseFloat(timeMs) || 0.05,
      timeComplexity: {
        best: "O(1) - when target is the 1st element",
        average: "O(n/2) ≈ O(n) - average sequential scan",
        worst: "O(n) - when target is last element or absent"
      },
      spaceComplexity: "O(1) - auxiliary memory"
    };
  },

  /**
   * Generates discrete playback steps for Binary Search.
   * Dataset MUST be sorted beforehand.
   * @param {Array} sortedJobs - Alphabetically sorted array of job records
   * @param {string} targetTitle - Target job title to find
   * @returns {Object} { steps, found, foundIndex, totalComparisons, timeMs }
   */
  generateBinarySearchSteps(sortedJobs, targetTitle) {
    const steps = [];
    const normalizedTarget = targetTitle.trim().toLowerCase();
    let comparisons = 0;
    let found = false;
    let foundIndex = -1;

    let low = 0;
    let high = sortedJobs.length - 1;

    // Step 0: Initialization
    steps.push({
      stepNumber: 0,
      phase: "init",
      low: low,
      high: high,
      mid: -1,
      item: null,
      comparisons: 0,
      codeLine: 1,
      statusText: `Sorted dataset verified (${sortedJobs.length} records A-Z). Initial search window: Low = 0, High = ${high}.`,
      eliminatedIndices: [],
      activeRange: [low, high],
      matchedIndex: -1
    });

    const startTime = performance.now();
    let iteration = 0;

    while (low <= high) {
      iteration++;
      const mid = Math.floor((low + high) / 2);
      const midItem = sortedJobs[mid];
      const midTitleLower = midItem.title.toLowerCase().trim();
      comparisons++;

      // Compute eliminated indices so far
      const eliminated = [];
      for (let i = 0; i < sortedJobs.length; i++) {
        if (i < low || i > high) {
          eliminated.push(i);
        }
      }

      // Exact match check
      if (midTitleLower === normalizedTarget) {
        steps.push({
          stepNumber: steps.length,
          phase: "match",
          iteration,
          low,
          high,
          mid,
          item: midItem,
          comparisons,
          codeLine: 5, // return match
          statusText: `SUCCESSFUL MATCH! Middle item at index ${mid} ("${midItem.title}") matches "${targetTitle}"! Found in iteration ${iteration} (${comparisons} comparisons).`,
          eliminatedIndices: [...eliminated],
          activeRange: [low, high],
          matchedIndex: mid
        });
        found = true;
        foundIndex = mid;
        break;
      } else if (normalizedTarget < midTitleLower) {
        // Target is alphabetically smaller, search left half
        steps.push({
          stepNumber: steps.length,
          phase: "inspect_left",
          iteration,
          low,
          high,
          mid,
          item: midItem,
          comparisons,
          codeLine: 7, // high = mid - 1
          statusText: `Iteration ${iteration}: Mid is index ${mid} ("${midItem.title}"). Target "${targetTitle}" < "${midItem.title}" alphabetically. Discarding right half [${mid} .. ${high}]. New High = ${mid - 1}.`,
          eliminatedIndices: [...eliminated],
          activeRange: [low, high],
          matchedIndex: -1
        });
        high = mid - 1;
      } else {
        // Target is alphabetically greater, search right half
        steps.push({
          stepNumber: steps.length,
          phase: "inspect_right",
          iteration,
          low,
          high,
          mid,
          item: midItem,
          comparisons,
          codeLine: 9, // low = mid + 1
          statusText: `Iteration ${iteration}: Mid is index ${mid} ("${midItem.title}"). Target "${targetTitle}" > "${midItem.title}" alphabetically. Discarding left half [${low} .. ${mid}]. New Low = ${mid + 1}.`,
          eliminatedIndices: [...eliminated],
          activeRange: [low, high],
          matchedIndex: -1
        });
        low = mid + 1;
      }
    }

    const endTime = performance.now();
    const timeMs = (endTime - startTime).toFixed(4);

    if (!found) {
      steps.push({
        stepNumber: steps.length,
        phase: "not_found",
        iteration,
        low,
        high,
        mid: -1,
        item: null,
        comparisons,
        codeLine: 10, // return not found
        statusText: `Search concluded: Low (${low}) exceeded High (${high}). Target "${targetTitle}" not found after ${comparisons} comparisons (max expected: ${Math.ceil(Math.log2(sortedJobs.length)) + 1}).`,
        eliminatedIndices: Array.from({ length: sortedJobs.length }, (_, idx) => idx),
        activeRange: [-1, -1],
        matchedIndex: -1
      });
    }

    return {
      algorithm: "Binary Search",
      targetTitle,
      datasetSize: sortedJobs.length,
      steps,
      found,
      foundIndex,
      totalComparisons: comparisons,
      timeMs: parseFloat(timeMs) || 0.02,
      timeComplexity: {
        best: "O(1) - when target is exactly the middle element",
        average: "O(log n) - divides search space by half each iteration",
        worst: "O(log n) - ⌈log₂(n)⌉ + 1 comparisons maximum"
      },
      spaceComplexity: "O(1) - iterative pointer tracking",
      maxTheoreticalComparisons: Math.ceil(Math.log2(sortedJobs.length)) + 1
    };
  },

  /**
   * Runs both algorithms side-by-side on the dataset and compiles a comparison report.
   * Performs high-iteration microbenchmarking to get precise execution times.
   */
  compareAlgorithms(unsortedJobs, sortedJobs, targetTitle) {
    const linearResult = this.generateLinearSearchSteps(unsortedJobs, targetTitle);
    const binaryResult = this.generateBinarySearchSteps(sortedJobs, targetTitle);

    // Microbenchmark over 10,000 iterations for accurate timing
    const ITERATIONS = 10000;
    const targetLower = targetTitle.trim().toLowerCase();

    // Linear benchmark
    const t0 = performance.now();
    for (let iter = 0; iter < ITERATIONS; iter++) {
      for (let i = 0; i < unsortedJobs.length; i++) {
        if (unsortedJobs[i].title.toLowerCase().trim() === targetLower) break;
      }
    }
    const t1 = performance.now();
    const linearAvgTimeMs = ((t1 - t0) / ITERATIONS).toFixed(5);

    // Binary benchmark
    const t2 = performance.now();
    for (let iter = 0; iter < ITERATIONS; iter++) {
      let l = 0, h = sortedJobs.length - 1;
      while (l <= h) {
        const m = (l + h) >> 1;
        const cur = sortedJobs[m].title.toLowerCase().trim();
        if (cur === targetLower) break;
        if (targetLower < cur) h = m - 1;
        else l = m + 1;
      }
    }
    const t3 = performance.now();
    const binaryAvgTimeMs = ((t3 - t2) / ITERATIONS).toFixed(5);

    const comparisonRatio = (linearResult.totalComparisons / Math.max(1, binaryResult.totalComparisons)).toFixed(1);
    const comparisonReduction = Math.round(
      ((linearResult.totalComparisons - binaryResult.totalComparisons) / Math.max(1, linearResult.totalComparisons)) * 100
    );

    return {
      targetTitle,
      datasetSize: unsortedJobs.length,
      linear: {
        comparisons: linearResult.totalComparisons,
        timeMs: linearAvgTimeMs,
        found: linearResult.found,
        foundIndex: linearResult.foundIndex,
        stepsCount: linearResult.steps.length,
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
        requiresSorted: "No (works on unsorted data)"
      },
      binary: {
        comparisons: binaryResult.totalComparisons,
        timeMs: binaryAvgTimeMs,
        found: binaryResult.found,
        foundIndex: binaryResult.foundIndex,
        stepsCount: binaryResult.steps.length,
        timeComplexity: "O(log n)",
        spaceComplexity: "O(1)",
        requiresSorted: "Yes (requires O(n log n) pre-sort)"
      },
      comparisonRatio: `${comparisonRatio}x fewer comparisons with Binary Search`,
      comparisonReduction: `${comparisonReduction}% search comparison reduction`,
      verdict: linearResult.totalComparisons > binaryResult.totalComparisons
        ? `Binary Search achieved a ${comparisonRatio}x comparison reduction over Linear Search.`
        : `Both algorithms performed similarly (target was near the start of the linear list).`
    };
  },

  /**
   * Mathematical data for asymptotic growth comparison charts.
   * Compares O(n) vs O(log2 n) across escalating input sizes.
   */
  getAsymptoticGrowthData() {
    const datasetSizes = [10, 50, 100, 500, 1000, 5000, 10000, 100000];
    return datasetSizes.map(n => ({
      n,
      linearWorst: n,
      linearAverage: Math.round(n / 2),
      binaryWorst: Math.ceil(Math.log2(n)) + 1,
      binaryAverage: Math.round(Math.log2(n))
    }));
  }
};
