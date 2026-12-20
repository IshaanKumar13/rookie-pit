# How to interpret Rookie Pit assessments

## Design

Students submit the pre-test before coursework. After the 22 core lessons, 12 labs and four pit faults, they submit the post-test to earn the certificate. Both tests count at any score. A saved draft or an old skip flag does not count as a submission. Previously submitted tests remain valid.

Each new browser profile randomly receives form A or B for the pre-test. The post-test uses the other form. Both contain 12 different prompts in matching skill, format, estimated difficulty and Bloom slots. The six skill areas are Java, safety, electrical systems, commands, control and motion. The four five-item checkpoints support review. They reuse some teaching questions and do not count toward pre/post gain.

Each submitted answer has a confidence rating from 1 to 4. An explicit unknown counts as a miss. Numeric predictions are compared numerically. Ordering and multi-select require the full sequence or set. Code is scored by its tests. The question navigator supports answering in any order. Before submission, review lists missing answers and confidence ratings. A submitted test enters history in question order. Question time includes idle and compile time. Visits accumulate when the learner moves between questions or saves and exits. Reloading restarts the current visit. It is not a measure of active attention.

The plan retains the safety track. At 80% or above, the corresponding non-safety lessons can start at prediction and come later. Below 50%, the plan recommends extra practice and moves introductory Java earlier when needed. Since there are only two items per skill, these thresholds currently mean two correct and zero correct. An assisted solution schedules practice in one day. A clean lesson pass schedules it in three. Incorrect assessment responses are due immediately.

## Results and limits

The chart uses each learner’s latest completed pre-test and latest completed post-test. Normalized gain is (post − pre) / (100 − pre) for percentages. A perfect pre-test or a missing score produces a dash. Only two questions contribute to each skill, so one changed answer moves the percentage by 50 points. If a returning learner skipped the original pre-test, a later score cannot reconstruct their original baseline.

The item review checked plain language, explicit units and aligned answer demands. The Java-only items use loops and numeric bounds without FRC background. Form tags match by construction. No representative sample, independent fairness panel, empirical equating, reliability study, external norms or causal validation exists. Repeated practice and reading solutions can raise scores. A certificate records completion only.

## Local records

The standard JSON backup includes versioned progress and submitted tests. The private backup also includes lesson notes. Unsubmitted answers, flags and draft Java source stay in IndexedDB on this browser. Save and exit returns to My learning. Submitting the test, restoring a backup or clearing data removes the corresponding drafts. CSV lists test, item ID, skill, correctness, confidence, elapsed milliseconds, per-item attempt and recorded choice. Code responses export only pass, fail or unknown. Users can inspect both previews before saving. The optional team code labels an in-memory comparison of this browser and a selected backup. It creates no account or remote group.

With consent, a mentor can analyze completed first attempts grouped by item. Compare proportion correct, distractor counts, confident misses and median response time. For discrimination, associate item correctness with the other-item score within the same form, using one independent first attempt per student. Small groups and near-constant responses make such estimates unstable. A single browser history cannot establish population difficulty. Treat timestamps and answer patterns as potentially identifying even without names.
