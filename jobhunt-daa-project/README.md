# 🚀 JOBHUNT – Job Vacancy Search System Using Searching Algorithms
### *A B.Tech Computer Science & Engineering DAA (Design and Analysis of Algorithms) Capstone Project*

---

## 📌 1. Project Overview

**JOBHUNT** is an interactive, modern web application engineered to bridge theoretical algorithmic computer science with real-world enterprise software. It provides job seekers and college students with an intuitive vacancy discovery portal while simultaneously serving as an **interactive laboratory demonstrating Linear Search and Binary Search algorithms** operating directly on realistic job datasets.

### Academic Details
- **Subject / Course:** Design and Analysis of Algorithms (DAA)
- **Program:** Bachelor of Technology (B.Tech) in CSE / IT
- **Target Application:** High-Scale Job Vacancy Search & Applicant Tracking System (ATS)
- **Core Algorithms:** Linear Search, Binary Search, Quick Sort / Merge Sort (for pre-sorting index)

---

## ✨ 2. Key Features & Modules

### A. Professional Landing & Discovery Portal
- **Header & Navigation:** Modern glassmorphic sticky navigation bar with light/dark theme toggle, active route indicators, and saved jobs badge counter.
- **Hero Section:** "Find Your Dream Job" welcome banner with multi-field search (keyword + location) and animated real-time platform statistics (36+ jobs, 25+ top tech employers, 8+ hubs, average package counter).
- **Domain Categories:** Quick-filter category pills (Software Engineering, AI & Data Science, Cloud & DevOps, Cybersecurity, Product & Design, Quality Assurance).
- **Featured Openings:** Curated showcase of high-demand vacancies from companies like Google, Uber, Amazon, Microsoft, Adobe, and NVIDIA.

### B. Dynamic Job Search & Multi-Criteria Filtering
- **Keyword Search:** Instant live search matching job titles, company names, and technical skills.
- **Multi-Level Filters:**
  - Location (Bengaluru, Hyderabad, Pune, Gurugram, Mumbai, Noida, Remote)
  - Job Domain / Category
  - Experience Level (Entry Level / Fresher, Mid Level, Senior Level)
  - Work Mode (Full-time Onsite, Hybrid, Remote)
  - Minimum Salary Package Slider (₹0 LPA to ₹40+ LPA)
- **Dynamic Sorting:** Sort by Featured, Salary (High to Low / Low to High), Title (A-Z / Z-A).
- **Search History:** Persisted recent search queries with one-click re-search and clear history options.
- **Recently Viewed Jobs:** Sidebar drawer tracking the candidate's inspection history.
- **Saved Bookmarks:** LocalStorage-backed bookmarking engine with dedicated "Saved Jobs" view.
- **No-Results Feedback:** Dynamic empty state offering suggestions and single-click filter resets.

### C. Detailed Job Modal & Quick Application
- **Comprehensive Job Dossier:** Verified employer badge, salary breakdown, experience requirement, detailed role summary, core responsibilities, technical skill pills, and academic eligibility criteria.
- **Interactive Quick Apply:** Candidate application modal with form validation (Name, Email, Phone, Expected CTC, Cover Note) and instant submission feedback.
- **Direct DAA Inspection:** "Inspect in DAA Lab" button that immediately loads the selected job title into the algorithm visualizer.

### D. The DAA Algorithms Laboratory (Core Academic Module)
1. **Linear Search Visualizer ($O(n)$):**
   - Sequential, item-by-item inspection of unsorted job records.
   - Full playback controls: Play, Pause, Step Next, Step Backward, Reset, and Speed Control Slider (200ms - 1500ms).
   - Visual array node states: Unvisited, Inspecting (pulsing amber glow), Match Found (radiant emerald green), and Mismatch (dimmed red).
   - Line-by-line synchronized pseudocode execution highlighter.
   - Real-time terminal log explaining the exact comparison at each step.
   - Metrics counters: Total comparisons made, current index $i$, remaining search space, time complexity $O(n)$.

2. **Binary Search Visualizer ($O(\log n)$):**
   - Demonstrates the **mandatory sorting prerequisite** (dataset sorted alphabetically A-Z).
   - Dynamic visual pointer badges: **Low ($L$)** in blue, **Mid ($M = \lfloor\frac{L+H}{2}\rfloor$)** in amber, **High ($H$)** in purple.
   - Visual elimination of search space: grays out and dims discarded halves (left or right) at every iteration.
   - Terminal status log detailing the mathematical decision (`Target < Mid` or `Target > Mid`).
   - Line-by-line synchronized pseudocode tracing.
   - Metrics counters: Total comparisons, Low/Mid/High indices, remaining search space, logarithmic complexity $O(\log n)$.

3. **Comparative Workbench & Dual Synchronized Race Mode:**
   - Benchmark both algorithms side-by-side against the identical target query.
   - **Synchronized Race Simulator:** Dual visual grid lanes where Linear Search steps through sequentially while Binary Search divides and finishes in 4-6 steps.
   - **Metrics Comparison Table:** Compares total comparisons, microbenchmarked average runtime over 10,000 iterations, space complexity, prerequisites, and percentage reduction.
   - **Comparative Bar Chart:** Visual proportion of comparisons made.
   - **Asymptotic Growth Table:** Theoretical comparison of $O(n)$ vs $O(\log_2 n)$ across input sizes from $n = 10$ to $n = 100,000$ records.

4. **Preset Test Cases:**
   - 🎯 **Best Case:** Target at index 0 for Linear, middle element for Binary.
   - ⏳ **Worst Case:** Target at final index for Linear, leaf element for Binary.
   - ❌ **Absent Case:** Target absent from dataset (verifying termination conditions).
   - 🎲 **Random Case:** Randomly selected vacancy.

---

## 📂 3. Project Directory Structure

```
jobhunt-daa-project/
├── index.html              # Main single-page application structure & modals
├── css/
│   └── styles.css          # Modern design system, themes, animations & responsive grid
├── js/
│   ├── data.js             # 36 realistic job vacancy records & dataset utilities
│   ├── algorithms.js       # Pure DAA search engines, step generators & microbenchmarks
│   ├── visualizer.js       # Interactive UI visualizer controller, pointers & race mode
│   └── app.js              # Application state, filters, router, local storage & modals
└── README.md               # Complete academic documentation & viva voce guide
```

---

## 🧮 4. Mathematical Complexity & Theoretical Analysis

### A. Linear Search Analysis
- **Algorithm Description:** Traverses the array sequentially from index $0$ to $n - 1$, comparing each record's key with the target.
- **Recurrence Relation:**
  $$T(n) = T(n - 1) + c$$
- **Complexity Breakdown:**
  - **Best Case:** $\Omega(1)$ — Target is found at index $0$ on the very first comparison.
  - **Average Case:** $\Theta(n / 2) \approx \Theta(n)$ — Target is randomly positioned in the array.
  - **Worst Case:** $O(n)$ — Target is at index $n - 1$ or does not exist in the collection.
  - **Auxiliary Space Complexity:** $O(1)$ — Only a single loop index pointer is maintained.

### B. Binary Search Analysis
- **Algorithm Description:** Operates on an array sorted in lexicographical order. Computes the middle index $M = \lfloor\frac{L + H}{2}\rfloor$. If target matches $M$, terminates. If target is lexicographically smaller, eliminates the right half by setting $H = M - 1$; otherwise eliminates the left half by setting $L = M + 1$.
- **Recurrence Relation:**
  $$T(n) = T\left(\frac{n}{2}\right) + c$$
  Applying **Master Theorem** ($a = 1, b = 2, f(n) = c = O(n^0)$):
  $$\log_b a = \log_2 1 = 0 \implies f(n) = \Theta(n^{\log_b a}) \implies T(n) = \Theta(\log_2 n)$$
- **Complexity Breakdown:**
  - **Best Case:** $\Omega(1)$ — Target is located at the exact middle index on the first check.
  - **Average Case:** $\Theta(\log_2 n)$ — Halves remaining search space each step.
  - **Worst Case:** $O(\log_2 n)$ — Maximum comparisons required is $\lceil \log_2(n) \rceil + 1$.
    - For $n = 36$: Maximum comparisons $= \lceil \log_2(36) \rceil + 1 = 6 + 1 = 7$ (Empirical maximum: **6 comparisons**).
  - **Auxiliary Space Complexity:** $O(1)$ — Iterative pointer-based execution uses constant memory.

### C. Scalability Comparison Matrix ($O(n)$ vs $O(\log_2 n)$)

| Dataset Size ($n$) | Linear Search (Worst: $n$) | Linear Search (Avg: $n/2$) | Binary Search (Worst: $\lceil\log_2 n\rceil + 1$) | Speedup / Reduction Factor |
|:---:|:---:|:---:|:---:|:---:|
| **36** (This Project) | 36 | 18 | 6 | **6.0x faster** |
| **100** | 100 | 50 | 7 | **14.3x faster** |
| **1,000** | 1,000 | 500 | 10 | **100.0x faster** |
| **10,000** | 10,000 | 5,000 | 14 | **714.3x faster** |
| **100,000** | 100,000 | 50,000 | 17 | **5,882.4x faster** |
| **1,000,000** | 1,000,000 | 500,000 | 20 | **50,000.0x faster** |

> **Key Engineering Takeaway:** Sorting an unsorted array incurs an initial cost of $O(n \log n)$ (e.g. using Merge Sort or Quick Sort). In real-world recruitment systems like LinkedIn, Indeed, or Naukri, the database is sorted or indexed **once** when postings are inserted. Subsequent searches by millions of active candidates run in $O(\log n)$, amortizing the initial sorting cost to near zero!

---

## 💻 5. How to Run the Website

The project is built entirely with vanilla web standards and requires **no external dependencies, Node.js installations, or bundlers**.

### Option 1: Direct File Launch (Easiest)
1. Navigate to the folder: `jobhunt-daa-project`.
2. Double-click `index.html` (or right-click $\rightarrow$ *Open with* $\rightarrow$ Google Chrome / Microsoft Edge / Firefox).
3. The application will launch instantly with complete functionality.

### Option 2: Using VS Code Live Server
1. Open the `jobhunt-daa-project` folder in Visual Studio Code.
2. Right-click `index.html` and click **"Open with Live Server"**.
3. The site opens at `http://127.0.0.1:5500`.

### Option 3: Using Python Built-in Server
Open PowerShell / Terminal in the project directory:
```bash
python -m http.server 8000
```
Open your browser at `http://localhost:8000`.

---

## 🎓 6. College Viva Voce & Presentation Questions

### Q1: Why can't Binary Search be performed on an unsorted dataset?
**Answer:** Binary Search relies on the **monotonic property** of sorted elements. At each step, it checks the middle element and decides whether the target lies in the left or right partition. If the array is unsorted, no guarantee exists that smaller elements lie to the left or larger elements lie to the right; discarding a half would discard potentially valid targets.

### Q2: What is the recurrence relation of Binary Search and how is it solved?
**Answer:** In Binary Search, an array of size $n$ is halved each iteration and one comparison is made:
$$T(n) = T\left(\frac{n}{2}\right) + 1$$
Using repeated substitution:
- $T(n) = T(n/4) + 1 + 1$
- $T(n) = T(n/2^k) + k$
When $n/2^k = 1 \implies 2^k = n \implies k = \log_2 n$.
Therefore, $T(n) = T(1) + \log_2 n = O(\log n)$.

### Q3: When is Linear Search preferred over Binary Search?
**Answer:**
1. When data is small ($n \le 20$), where cache locality and lack of sorting overhead make linear search faster in practice.
2. When the data arrives dynamically in an unsorted stream and searches occur only once (sorting would cost $O(n \log n)$, whereas a single linear scan is only $O(n)$).
3. When accessing sequential data structures like singly-linked lists where random access ($O(1)$ index lookup) is impossible.

### Q4: How do commercial database systems (PostgreSQL, MySQL, Oracle) utilize these algorithms for job search indexing?
**Answer:** Real-world databases do not store flat arrays; they build **B-Tree and B+ Tree indexes** over searchable columns (such as `job_title` or `company_name`). A B+ Tree is a self-balancing, multi-way generalization of a Binary Search Tree (BST), allowing logarithmic $O(\log n)$ search, insertion, and range queries on disks with minimal I/O operations.

---

## 👥 7. Academic Submission Information
- **Project Name:** JOBHUNT – Job Vacancy Search System Using Searching Algorithms
- **Author / Student:** B.Tech Computer Science & Engineering Candidate
- **Course:** Design & Analysis of Algorithms (DAA) Laboratory
- **Technologies:** HTML5, CSS3, ES6+ JavaScript, Client LocalStorage
- **Academic Year:** 2026 - 2027
