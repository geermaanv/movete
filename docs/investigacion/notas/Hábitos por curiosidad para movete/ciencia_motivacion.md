# Behavioral science for a curiosity-driven habit app (hourly movement snacks + weekly self-data puzzle)

Context: single user, 56 years old, hourly "movement snacks", weekly puzzle that reveals insights about his own data. Notes current as of Dec 2026. Evidence-strength labels: STRONG (meta-analysis / large preregistered field RCT), MODERATE (several lab studies or one good field study), WEAK (single small study, press-release-only, or failed replication).

## 1. Information-gap curiosity: does withheld information motivate repeated behavior, and for how long?

### Takeaway
Curiosity reliably engages reward circuitry and boosts memory in the lab (MODERATE), and curiosity "teasers" can nudge a simple physical behavior by roughly 10% in the field (WEAK–MODERATE, mostly press-release evidence). No study I found shows that curiosity alone sustains a behavior for months; durability evidence points the other way (temptation bundling effects faded after a break). Curiosity is a good **hook** and **reward**, not a habit engine on its own.

### Cited Findings
- **Kang et al. 2009** (Psychol Sci 20(8):963–73): fMRI with trivia questions; self-rated curiosity correlated with caudate activity (anticipated-reward region); curiosity increased memory-area activity after incorrect guesses; higher curiosity predicted better recall of surprising answers 1–2 weeks later. The authors frame curiosity as an inverted-U function of knowledge: the gap grows with initial learning and shrinks as knowledge increases. — [PubMed](https://pubmed.ncbi.nlm.nih.gov/19619181/); [full text CMU](https://www.cmu.edu/dietrich/sds/docs/loewenstein/WickCandleLearning.pdf)
  - Strength: small imaging sample (secondary report: ~19 participants, 40 trivia items) — treat as MODERATE/early evidence. — [Berkeley page](https://neuroecon.berkeley.edu/papers/papers_files/Kang_PsychSci_2009.html)
- **Gruber, Gelman & Ranganath 2014** (Neuron 84(2):486–496): memory was better, both immediately and one day later, for answers people were curious about and for *incidental* material (unrelated faces) shown during high-curiosity states. Anticipatory midbrain/hippocampus activity and their connectivity predicted the incidental-memory benefit. — [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4252494); [ScienceDaily](https://www.sciencedaily.com/releases/2014/10/141002123631.htm)
  - Later framework (Gruber & Ranganath 2019): curiosity improves learning through attention during information seeking and through stronger memory consolidation. — [PMC6891259](https://pmc.ncbi.nlm.nih.gov/articles/PMC6891259)
- **Hsee & Ruan 2016, "The Pandora Effect"** (Psychol Sci 27(5):659–666): in four experiments, people chose to resolve uncertainty even when this meant aversive outcomes (clicking pens that might deliver electric shocks, playing unpleasant sounds), with no apparent benefit. Asking people to predict the consequences of their choices dampened the effect. — [SAGE](https://journals.sagepub.com/doi/10.1177/0956797616631733); [Chicago Booth Review](https://www.chicagobooth.edu/review/why-curiosity-gets-better-us)
- **Curiosity nudge for exercise (Polman et al., APA 2016):** trivia questions posted by elevators, answers placed in the stairwell; stair use rose about 10% (one sensor count reported 9.8%; a class-run version over 23 days reported 8.3%). Evidence is a convention presentation plus press coverage; I found no peer-reviewed paper. — [APA press release](https://www.apa.org/news/press/releases/2016/08/curiosity-behavior); [ScienceDaily](https://www.sciencedaily.com/releases/2016/08/160804135417.htm)
- **Temptation bundling, Milkman, Minson & Volpp 2014** (Management Science 60(2):283–299): 226 university gym members over 9 weeks; access to page-turner audiobooks *only* at the gym increased visits initially, but the effect wore off after the Thanksgiving break. After the study, 61% chose to pay for gym-only access to the audiobooks (demand for a commitment device). — [PubMed](https://pubmed.ncbi.nlm.nih.gov/25843979/); [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4381662/); [Wharton Knowledge](https://knowledge.wharton.upenn.edu/article/researchers-used-hunger-games-encourage-healthier-choices/)

### Inferences
- The weekly puzzle that reveals something about the user's own data is a well-grounded design. It is an information gap the user can close only by generating data (doing snacks), and it is about the self, which is plausibly high-curiosity content. Design the teaser so the gap is **specific and moderately sized**. Per the Kang inverted-U, a teaser that reveals almost nothing ("something interesting happened") or nearly everything produces little curiosity. Example: "Your best afternoon hour this week was not the one you think."
- **Make the reveal contingent on the behavior** (as in the stairwell and audiobook designs), but **don't make it punitive**. If missing snacks withholds the reveal entirely, the curiosity hook turns into a loss/streak mechanic (see section 4). Better: the puzzle always resolves, but more snacks unlock richer or more pieces.
- **Durability:** the field evidence (audiobooks fading after a break; the stair nudge measured over weeks) suggests novelty-driven curiosity decays. Rotate puzzle formats and keep the "new" information genuinely new. Data-about-self puzzles risk repetition after a few months, since the same patterns recur.
- **Pandora backfire:** curiosity can drive people to resolve uncertainty even when the result is unpleasant, and it can feel compulsive. For a 56-year-old's health data, avoid teasers that lead into anxiety-provoking reveals (e.g., "your heart rate did something odd"). Hsee & Ruan's finding that *thinking about consequences* dampens curiosity suggests keeping teasers playful, not alarming.
- Gruber's incidental-memory effect suggests attaching a single health/movement tip to the moment of high curiosity (just before the reveal) may improve retention of the tip. This is an extrapolation from lab memory tasks.

### Gaps
- I found no study testing whether curiosity about withheld *personal data* sustains repeated physical activity beyond a few weeks.
- I could not locate the peer-reviewed version of the Polman stair study or its exact effect size/CI.
- The exact effect size of the 2014 temptation-bundling study (an initial increase of roughly 51% in the full-treatment arm is often quoted) was not verified from the full text in this session; check the PMC article.
- A larger temptation-bundling follow-up (Kirgios, Milkman et al.) reportedly found a smaller ~10–14% boost in weekly workout likelihood; this was seen only in a search summary and not verified.
- Loewenstein 1994 (Psychol Bull) itself was not fetched; it is the theoretical source for the information-gap account (curiosity arises when attention is drawn to a gap in one's knowledge).

## 2. Zeigarnik / Ovsiankina effects: replication status

### Takeaway
The 2025 meta-analysis (Ghibellini & Meier) concludes that the **Zeigarnik effect (better memory for unfinished tasks) does not hold reliably**, while the **Ovsiankina effect (a tendency to resume interrupted tasks) is robust**. For app design, "leaving things unfinished" may prompt *resumption*, but don't count on it making users *remember* the app.

### Cited Findings
- Ghibellini & Meier (2025), "Interruption, recall and resumption: a meta-analysis of the Zeigarnik and Ovsiankina effects," *Humanities and Social Sciences Communications* 12 (DOI 10.1057/s41599-025-05000-w). Conclusion: the Ovsiankina effect represents a general tendency, whereas the Zeigarnik effect lacks universal validity. Historical studies may have been inflated by experimenter authority, perceived situational demands and participant involvement. — [IDEAS/RePEc](https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html); [author PDF, Univ. Bern](https://www.kog.psy.unibe.ch/e48276/e1785865/s41599-025-05000-w1_ger.pdf); [Ghibellini thesis](https://boristheses.unibe.ch/4796/1/23ghibellini_r.pdf)
- Secondary reports put the pooled Ovsiankina resumption rate at about 67% vs a 50% baseline, and the Zeigarnik recall ratio near 1 (~0.99, i.e., no advantage). I could not verify these numbers against the full text (the PDF server returned 503). — [Wikiwand summary](https://www.wikiwand.com/en/articles/Zeigarnik_effect)

### Inferences
- Design implication: a visibly "incomplete" weekly puzzle (e.g., 5 of 7 pieces revealed) leans on the Ovsiankina resumption tendency, which has better support. Don't justify it with Zeigarnik "it will stay on his mind" claims, which are weak.
- Ovsiankina effects were shown for tasks that were already started and then interrupted. An unstarted puzzle probably gets no such pull. Let the user *start* the puzzle early in the week (reveal piece 1 on Monday).
- Backfire risk: unresolved items also generate intrusive thoughts and pressure. Hourly prompts that each leave "an open loop" could feel naggy; keep open loops at the weekly-puzzle level, not every hour.

### Gaps
- Exact pooled effect sizes, k, and moderator estimates from the 2025 meta-analysis were not confirmed from the full text.

## 3. Variable / uncertain rewards vs predictable rewards (health behavior)

### Takeaway
Uncertain rewards can motivate *more* than certain, larger rewards, but only when the person focuses on the *process* and the uncertainty is resolved **immediately** after the action (MODERATE, lab/field studies from one research group). The largest exercise field test (Milkman megastudy, n = 61,293) found that the best interventions were small, **certain** micro-rewards, especially a bonus for returning after a missed workout. Few effects persisted after the program ended.

### Cited Findings
- **Shen, Fishbach & Hsee 2015** (J Consumer Research 41(5):1301–1315), "The Motivating-Uncertainty Effect": across four studies with real rewards, people invested more effort for an uncertain reward (50% $2 / 50% $1) than for a certain $2. In one study, more people finished drinking a quantity of water for the uncertain reward. The effect appears only when people focus on the process of pursuing the reward, not on the outcome; the proposed mechanism is excitement. — [RePEc](https://econpapers.repec.org/RePEc:oup:jconrs:doi:10.1086/679418); [Chicago Booth Review](https://www.chicagobooth.edu/review/uncertainty-can-improve-motivation)
- Follow-up work from the same group: uncertain rewards are effective only if the uncertainty is resolved immediately, and only after (not before) the behavior has been done. — [Chicago Booth Review](https://www.chicagobooth.edu/review/how-offering-random-rewards-can-shape-customer-behavior); [UChicago News](https://news.uchicago.edu/story/how-uncertain-rewards-spur-repeat-purchases)
- **Milkman et al. 2021, Nature 600:478–483, "Megastudies improve the impact of applied behavioural science"**: 61,293 members of 24 Hour Fitness; 54 four-week digital programs designed by 30 scientists.
  - 45% of interventions significantly increased weekly gym visits, by 9%–27% (0.14–0.40 extra visits/week vs a placebo mean of 1.48/week). No treatment reduced visits. — [Nature paper PDF (gwern mirror)](https://Www.Gwern.net/doc/statistics/prediction/2021-milkman.pdf)
  - Every one of the 24 effective treatments included planning, reminders and micro-incentives. That baseline package alone produced a 9% increase (b = 0.14, 95% CI 0.04–0.23). — [same](https://Www.Gwern.net/doc/statistics/prediction/2021-milkman.pdf)
  - Top performer: a **bonus of 125 points (US$0.09) for returning to the gym after a missed workout**, +0.40 visits/week (+27% vs placebo; +16% vs the planning/reminder/micro-incentive baseline, b = 0.27, P = 0.010). A 225-point ($0.16) version produced +23%. Other top-5 conditions: higher incentives ($1.75/visit, +25%); a descriptive social norm ("most Americans exercise and the fraction is growing", +24%); and letting people choose gain vs loss framing of rewards (+19%). The authors warn that top-of-distribution estimates are probably inflated (winner's curse). — [same](https://Www.Gwern.net/doc/statistics/prediction/2021-milkman.pdf)
  - **Durability:** only 8% of interventions produced significant increases in the 4 weeks after the program (2.5% expected by chance). Pooled across all conditions, each extra visit during the intervention yielded about 0.28 extra visits over the following 10 weeks (95% CI 0.07–0.59). — [same](https://Www.Gwern.net/doc/statistics/prediction/2021-milkman.pdf)
  - Experts and lay forecasters failed to predict which interventions would work best. — [same](https://Www.Gwern.net/doc/statistics/prediction/2021-milkman.pdf); [Penn Today](https://penntoday.upenn.edu/news/wharton-study-best-ways-boost-workout-habits)
  - Milkman's interpretation: the "return after a miss" bonus works by drawing attention to avoiding *multiple consecutive* misses, not because of the money. — [Penn Today](https://penntoday.upenn.edu/news/wharton-study-best-ways-boost-workout-habits)
  - The megastudy also tested "Bonus for Consistent Exercise Schedule", "Rigidity Rewarded" and "Bonus for Variable Exercise Schedule"; none were among the five standout conditions (they appear mid/low in the ranking figure). — [same](https://Www.Gwern.net/doc/statistics/prediction/2021-milkman.pdf)

### Inferences
- For hourly snacks: reward the **return after a miss** more saliently than an unbroken run. Example: "Welcome back — this snack unlocks an extra puzzle clue." This is the single best-evidenced mechanic here, and its cost is trivial.
- Use variability for the **content of the reveal** (which insight, which clue), resolved **immediately after** the snack, not as a gamble before it. This matches the Shen/Fishbach conditions. Avoid "spin to see if you earn anything" designs that are resolved before the behavior or that can return nothing; those drift toward slot-machine dynamics.
- Expect decay: megastudy effects mostly vanished after 4 weeks. Plan for the mechanic to support a transition to habit (section 5) and to be refreshed, not to work forever.
- Megastudy participants were gym members, mostly younger, with cash points; generalizing to a 56-year-old doing home movement snacks with non-monetary rewards is an extrapolation.

### Gaps
- I found no strong evidence on variable vs fixed *non-monetary/informational* rewards for physical activity in older adults.
- Lottery-based incentive RCTs in health (e.g., Volpp lotteries, Patel et al. physical-activity lotteries) were not reviewed in this session.

## 4. Fresh start effect

### Takeaway
People initiate aspirational behavior more often right after temporal landmarks (new week/month/year, birthdays, holidays). The original evidence is archival/correlational field data (MODERATE). I found no direct replication of the gym finding in this session. The design use is cheap: frame restarts on Mondays, months and birthdays, and give the user explicit "new chapter" moments after lapses.

### Cited Findings
- Dai, Milkman & Riis 2014 (Management Science 60(10):2563–2582): three archival studies. Google searches for "diet", gym visits and goal commitments (stickK) all rise after landmarks such as the start of a week, month, year or semester, birthdays and holidays. In the gym data (Penn undergraduates), visits rose at the start of each week, month, semester and year and after birthdays, with 21st birthdays as an exception. — [paper PDF (Wharton)](https://faculty.wharton.upenn.edu/wp-content/uploads/2014/06/Dai_Fresh_Start_2014_Mgmt_Sci.pdf); [RePEc](https://econpapers.repec.org/RePEc:inm:ormnsc:v:60:y:2014:i:10:p:2563-2582)
- Scientific American: the post-birthday increase in gym probability is equivalent to keeping the gym open for two extra hours. — [Scientific American](https://www.scientificamerican.com/article/is-it-the-right-time-for-a-fresh-start/)
- Dai, Milkman & Riis 2015 (Psychol Sci): experiments showing that landmarks framed as *new beginnings* increase goal initiation, i.e., the framing of a date matters, not just the date itself. — [paper PDF](https://anderson-review.ucla.edu/wp-content/uploads/2021/03/Dai-Milkman-Riis_2015_TemporalLandmarks_APS_0956797615605818.pdf)

### Inferences
- Use the weekly puzzle cycle as a built-in "fresh start": each Monday's new puzzle is a clean slate, so a bad week doesn't carry over. This also defuses streak-breaking (section 5).
- Explicitly label meaningful dates for the user (his birthday, month starts, season changes) as "new chapter" points to restart or upgrade the routine.
- **Backfire:** fresh starts can license procrastination ("I'll restart Monday"). Pair them with the "return after a miss" bonus so the *next hour* is always a valid restart point, not just next Monday.

### Gaps
- Direct preregistered replications of the fresh start effect on exercise were not found in this session; evidence for *engineered* fresh starts (an app declaring one) is thinner than for natural landmarks.

## 5. Streaks, what-the-hell effect, streak breaking and forgiveness

### Takeaway
Intact streaks increase continued engagement, and *highlighting a broken streak* reduces it (MODERATE: 7 studies, Silverman & Barasch 2023, small-to-moderate effects). The damage is larger when the person blames himself and smaller when the streak can be "repaired." Industry data (Duolingo) suggest streak protection features help retention, but that data is self-reported, mostly correlational, and from a company with an interest in the result. For a single user with hourly snacks, a strict hourly streak is very likely to break and is risky.

### Cited Findings
- Silverman & Barasch 2023, "On or Off Track: How (Broken) Streaks Affect Consumer Decisions," J Consumer Research 49(6):1095–1117: in seven studies, intact streaks highlighted via behavioral logs increase subsequent engagement relative to highlighted broken streaks. The effect is amplified when people attribute the break to themselves rather than external factors, and attenuated when they can "repair" the streak. People will even pay costs (e.g., watch an ad) to repair one. — [CU Boulder summary](https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions); [UD repository](https://udspace.udel.edu/items/42ce576b-8e1f-429a-8541-e29e48dbcfbb)
- Example effect size (one study): about 66% chose another strength exercise when the streak was intact vs about 58% when it was broken. — [Psychology Today](https://www.psychologytoday.com/us/blog/ulterior-motives/202306/how-broken-streaks-sap-motivation)
- Authors' advice: apps may do better not to dwell on broken streaks; people tend to drop off once streaks break. — [Psychology Today](https://www.psychologytoday.com/us/blog/ulterior-motives/202306/how-broken-streaks-sap-motivation); [UDaily](https://udel.edu/udaily/2024/march/power-of-streaks-motivation-jackie-silverman)
- Duolingo (company blog, not peer-reviewed): learners who reach a 7-day streak are 3.6x more likely to complete their course (correlational, selection effect likely). A Streak Wager A/B test raised Day-7 retention by 14%. Allowing up to two streak freezes increased daily active learners by about 0.38%. — [Duolingo blog: streak research](https://blog.duolingo.com/duolingo-streak-research/); [Duolingo: improving the streak](https://blog.duolingo.com/improving-the-streak); [Duolingo: how the streak builds habit](https://blog.duolingo.com/how-duolingo-streak-builds-habit)
- Milkman megastudy: rewarding *returns after a miss* was the best intervention, while rewarding rigid consistency ("Rigidity Rewarded", "Bonus for Consistent Exercise Schedule") was not a standout. This indirectly supports forgiveness over strictness. — [Nature PDF](https://Www.Gwern.net/doc/statistics/prediction/2021-milkman.pdf)
- Lally et al. 2010: missing one opportunity did not materially affect habit formation, so a single miss is not a behavioral reason to "reset." — [UCL news](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit); [BPS Research Digest](https://bps.org.uk/research-digest/how-form-habit)

### Inferences
- **Don't build an hourly streak.** At ~8–12 opportunities a day, breaks are inevitable, and breaks attributed to oneself are the most demotivating kind. If streaks are used at all, make them **daily or weekly with a threshold** (e.g., "≥6 snacks today counts as a day"), with automatic forgiveness (1–2 freezes per week) or repair (a make-up snack later in the day).
- Never show "streak lost: 0" in a highlighted way. Show cumulative totals ("312 snacks since September") and the most recent restart, which don't reset.
- Frame misses as external when plausible ("busy meeting block?"), since self-attribution amplifies the drop-off.
- The **what-the-hell effect** (abstinence-violation reasoning: "I already blew it, so I'll quit for the day") is the theoretical reason strict streaks backfire. See Gaps on its evidence base.
- Lally's finding that one miss doesn't harm habit formation is also a message to show the user directly.

### Gaps
- The classic "what-the-hell"/abstinence-violation evidence (Polivy & Herman dieting studies; Cochran & Tesser 1996 on goal framing) was not retrieved in this session, so no effect sizes or replication status are given. It is largely dieting-lab evidence; I found no replication data for exercise apps.
- Duolingo figures are company-reported, without methods or CIs; no independent peer-reviewed RCT of streak freezes was found.
- No peer-reviewed study was found on streaks specifically for older adults.

## 6. Habit formation: timing, context-dependent repetition, implementation intentions, habit stacking

### Takeaway
Automaticity grows asymptotically with **context-cued repetition**: a median of ~59–66 days in the few studies that measure it, with enormous individual variation (4–335 days). The "21 days" claim is refuted (STRONG for "longer than 21 days and highly variable"; WEAK for any single precise number because n is small). Implementation intentions ("if X, then I will Y") have a robust medium-to-large average effect on goal attainment (d ≈ 0.65), but a smaller effect for physical activity (g ≈ 0.31).

### Cited Findings
- **Lally et al. 2010** (Eur J Soc Psychol): 96 participants chose a daily health behavior tied to a cue. Mean time to reach a plateau of automaticity was 66 days, ranging from 18 days to a predicted 254 days. The upper end is an extrapolation, since the study ran 84 days. Missing one opportunity did not materially affect habit formation, but very inconsistent performers did not form habits. — [UCL news](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit); [UCL BSH blog](https://blogs.ucl.ac.uk/bsh/2012/06/29/busting-the-21-days-habit-formation-myth/); [BPS Research Digest](https://bps.org.uk/research-digest/how-form-habit)
- **Singh, Murphy, Maher & Smith 2024** (Healthcare 12(23):2488), systematic review/meta-analysis: 20 studies, 2,601 adults. Only 4 studies directly reported time to habit: medians of 59–66 days, means of 106–154 days, individual range 4–335 days. Habit strength was associated with practice frequency, timing (**morning** practices stronger), enjoyment, and **self-chosen** behaviors. The authors conclude the results refute the notion that habits generally form in ~21 days. — [PubMed](https://pubmed.ncbi.nlm.nih.gov/39685110/); [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11641623/); [EurekAlert](https://www.eurekalert.org/news-releases/1071242)
- **Gollwitzer & Sheeran 2006** (Adv Exp Soc Psychol) meta-analysis: 94 independent studies, >8,000 participants; implementation intentions improve goal attainment beyond goal intentions alone, d = 0.65 (medium-to-large). — [Uni Konstanz review](https://kops.uni-konstanz.de/server/api/core/bitstreams/eb48c8cf-7855-478e-90ec-1ea6d44f8252/content); [PMC8149892](https://pmc.ncbi.nlm.nih.gov/articles/PMC8149892)
- A meta-analysis of physical-activity interventions using implementation intentions found a smaller effect, g = 0.31 at post-intervention. — [PMC8149892](https://pmc.ncbi.nlm.nih.gov/articles/PMC8149892)
- Clinical/analogue samples: d+ = 0.99 for goal attainment (excluding one outlier). — [White Rose eprint](https://eprints.whiterose.ac.uk/id/eprint/94825/3/WRRO_94825.pdf)
- In the Milkman megastudy, planning prompts plus reminders plus micro-incentives formed the effective baseline (+9%). Variants that only encouraged or explained planning were not standouts. — [Nature PDF](https://Www.Gwern.net/doc/statistics/prediction/2021-milkman.pdf)

### Inferences
- **"Hourly" is a time cue, not a context cue.** Habit theory says automaticity grows from a *stable context cue*, such as an event in the routine. Consider anchoring snacks to recurring events (after each call, after refilling water, after sending an email batch, at the top of the hour *when the watch buzzes*) and having the user write explicit if-then plans: "When my watch buzzes at :00, I stand up and do 10 squats beside my desk." This is "habit stacking", the popular name for a cue-based implementation intention.
- Let him **choose** the snack types (self-selected habits are stronger) and favor some **morning** snacks.
- Set expectations: tell the user it will likely take ~2 months or more, with wide variation. "Day 21" should not be marketed as a milestone.
- Plan for the hourly prompt to become *redundant*: as automaticity rises, the external reminder should fade, or the app should check whether he moved without a prompt. Reminder-dependence is a known limit of prompted behavior. This is an inference, not a tested finding in my sources.

### Gaps
- "Habit stacking" as a named technique (popularized by James Clear / BJ Fogg) has no dedicated RCT evidence in my sources beyond implementation-intention research.
- No habit-formation-time data specific to adults over 50 or to brief, frequent "movement snacks."

## 7. Overjustification, self-determination theory and gamification

### Takeaway
Expected, tangible, performance-contingent rewards reliably undermine *free-choice intrinsic motivation* in lab tasks that were already interesting (Deci, Koestner & Ryan 1999: d ≈ −0.28 to −0.40; STRONG, though contested by Cameron & Pierce). Gamification shows a small positive average effect on motivation (g = .36) that is less stable in rigorous studies and was not checked for publication bias. Design implication: make rewards **informational** (competence feedback, self-insight) rather than controlling, and support autonomy.

### Cited Findings
- Deci, Koestner & Ryan 1999 (Psychol Bull 125(6):627–668), 128 studies: tangible rewards undermined free-choice intrinsic motivation, including performance-contingent rewards. Reported ds were −0.40, −0.36 and −0.28 for the respective reward categories (the abstract lists them alongside "all tangible rewards" and "all expected rewards"). The effects were more detrimental for children than college students. Verbal rewards (positive feedback) tended to *enhance* intrinsic motivation. — [PubMed](https://pubmed.ncbi.nlm.nih.gov/10589297/); [full text](https://depts.washington.edu/techdocs/papers/deciExtrinsicRewardsAndIntrinsicMotivation99.pdf)
- Contested: Cameron & Pierce (1994) found the undermining effect minimal; Deci et al. argued that analysis was flawed (debate continued in 2001). — [Deci et al. 2001, Rev Educ Res](https://selfdeterminationtheory.org/SDT/documents/2001_DeciKoestnerRyan.pdf); [SAGE](https://journals.sagepub.com/doi/10.3102/00346543071001001)
- Sailer & Homner 2020 (Educ Psychol Rev 32(1):77–112), gamification of learning: motivational outcomes g = .36 (95% CI 0.18–0.54; k = 16, N = 2,246); cognitive g = .49. Motivational and behavioral effects were less stable in high-rigor subsplits; no publication-bias evaluation was attempted; "motivation" pooled heterogeneous constructs. — [Springer](https://link.springer.com/article/10.1007/s10648-019-09498-w); [open PDF](https://opus.bibliothek.uni-augsburg.de/opus4/files/109056/109056.pdf)

### Inferences
- A 56-year-old doing movement snacks for his own health is a case where *identified* motivation (valuing the outcome) matters more than enjoyment of squats per se. Overjustification risk is mainly to any intrinsic interest he has in the **puzzle/insight**. Keep the puzzle framed as "discover something about yourself" (informational, competence) rather than "earn points/badges" (controlling).
- Undermining is strongest for **expected, tangible, contingent** rewards. Points and badges are not tangible, but if they're framed as payment for compliance ("do 8 snacks to earn the puzzle"), they function as controlling contingencies. Prefer: the puzzle is always available, and snacks *enrich* it (more data, more clues). This is autonomy-supportive and still behavior-linked.
- Positive verbal/competence feedback (e.g., "your afternoon slump is shorter on days with 3+ snacks before noon") aligns with the enhancing side of the 1999 findings and with SDT's competence need.
- Autonomy: let him set snack targets, snooze or skip hours without penalty, and pick the puzzle themes. Relatedness is limited in a single-user app; optional sharing of a weekly insight with a friend or partner could fill it (untested here).
- Backfire signals to monitor: the user doing snacks only on puzzle days, or stopping when the novelty fades. These suggest the extrinsic hook is carrying the behavior rather than seeding a habit.

### Gaps
- No meta-analysis specifically on gamification of *physical activity* apps, or of SDT-based app design in older adults, was retrieved in this session (e.g., Mazeas et al. 2022 on gamification for physical activity was not checked).
- Whether informational self-data rewards can produce overjustification has not been directly tested, as far as I found.
