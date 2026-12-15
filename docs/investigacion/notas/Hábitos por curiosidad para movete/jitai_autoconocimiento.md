# JITAI, notification timing and fatigue in mHealth, and personal informatics (self-knowledge insights)

App context: a single-user Android app. Hourly notifications from 9:00 to 19:00 (11 per day) ask "¿Para qué estás?" with 1 min / 3 min / snooze options. A weekly mosaic shows insights such as best hour, weekday patterns, exercise combinations, progress projection and time to re-entry after gaps. It also has habit tracking, including Loop history.

Research date: 2026-12-15. About 18 tool calls. Several primary PDFs could not be read: the Dartmouth server was down, core.ac.uk returned 403, the Choe PDF returned 404 and PubMed showed a bot check. Where that happened, the claim relies on abstracts or secondary summaries, and the note says so.

---

## 1. HeartSteps: effect of activity suggestions, decay over time, context dependence

### Takeaway
In the HeartSteps micro-randomized trial (MRT), contextually tailored walking suggestions roughly doubled steps in the following 30 minutes on day 1. The effect fell by about 2–3% per day and could no longer be detected after about 4 weeks. Participants said the suggestions became boring after 2–4 weeks. Walking suggestions worked better when the person was at home or work. Anti-sedentary suggestions had no detectable effect. HeartSteps aimed for about 2 suggestions per day, much lower than this app's 11 per day.

### Cited Findings
- Design: 44 adults recruited, 37 analyzed, over 42 days. There were up to 5 decision points per day. At each one the app randomized: no suggestion 0.4, walking suggestion 0.3, anti-sedentary suggestion 0.3. Of 6,061 available decision points, 3,594 got a suggestion (59.3%), about 2.4 per day. — [Klasnja et al. 2019, Ann Behav Med (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6401341)
- Average effect: any suggestion vs none gave +14% steps in the following 30 minutes (e^b = 1.14, 95% CI 0.99–1.31, p = .06). That is about +35 steps over a mean of 253. — [Klasnja et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6401341)
- Decay: on day 1, any suggestion gave +66% (about 167 steps, p < .01). The effect fell about 2% per day and could not be distinguished from zero by about day 28. Walking suggestions alone gave +107% (about 271 steps) on day 1 and fell about 3% per day, undetectable by about day 29. — [Klasnja et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6401341)
- Suggestion type: walking suggestions averaged +24% over the study (about 59 steps, p = .02). Anti-sedentary suggestions were positive but not significant, even though users rated them "fun". — [Klasnja et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6401341)
- Habituation: the authors attribute the decline mainly to habituation. Participants reported the suggestions became boring after 2–4 weeks. Burden was limited by availability rules: no suggestion while walking or driving, or shortly after activity. The authors recommend reinforcement learning to personalize timing and frequency. — [Klasnja et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6401341)
- Day-in-study moderation (illustrative re-analysis, log scale): suggestion effect β0 = 0.507 (95% CI 0.201–0.814). Suggestion × day = −0.018 per day (95% CI −0.031 to −0.006, p = .005). — [Qian et al. 2022, Psychological Methods (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9276848)
- Location moderation: the walking suggestion effect away from home/work was 0.050 (p = .64), not significant. The extra effect at home/work was +0.377 (95% CI 0.001–0.753, p = .049). Anti-sedentary × home/work was −0.142 (ns). So walking suggestions were effective mainly at home or work. — [Qian et al. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9276848)
- Planning prompts the evening before did not detectably moderate the next day's suggestion effect: interaction 0.046 (p = .73). — [Qian et al. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9276848)
- Dose: the designers chose a low frequency, about 2 suggestions per day, "to minimize burden and reduce the risk of habituation". They treated habituation and burden as explicit research questions. — summarized in search results for [Klasnja et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6401341) and the [trial registry](https://ctv.veeva.com/study/a-micro-randomized-trial-of-heartsteps-an-mhealth-intervention-for-increasing-physical-activity) (the registry lists a 0.6 send probability, which matches 0.3 + 0.3).
- HeartSteps V2/V3 (2025 arXiv preprint, Meng, Dempsey, Liao, Reid, Klasnja, Murphy): this later trial targeted interrupting sedentary behavior and used an online sampling algorithm (SeqRTS) under design constraints. It is a methods paper. I did not find primary outcome results. — [arXiv 2501.02137 (preprint)](https://web3.arxiv.org/pdf/2501.02137)
- In the HeartSteps V2 reinforcement-learning work, sending now is described as having a "negative impact on the future rewards due to user habituation and/or burden". That is, each prompt has a cost for later prompts. — summarized in search results citing Liao et al. 2019/2020 (RL HeartSteps); [arXiv 1909.03539](https://arxiv.org/pdf/1909.03539)

### Inferences
- With 11 prompts per day, this app runs at about 4–5 times the HeartSteps dose. The HeartSteps evidence says novelty wears off in 2–4 weeks even at 2–3 prompts per day. A strong early effect followed by decay is the expected pattern, not a sign that something is broken.
- The effect depends on context: it was larger at home or work, where the person can actually act. A useful rule for this app is to send only when 1–3 minutes of movement is realistic, and to learn which hours produce responses.
- HeartSteps randomized "no suggestion" 40% of the time, partly for the experiment and partly to limit burden. For one user, deliberately skipping some hours at random also gives a personal causal estimate: steps or responses after a prompt vs no prompt. That kind of personal finding is exactly what the weekly mosaic could show.

### Gaps
- I could not confirm a published HeartSteps V2/V3 primary outcome paper (effect sizes, decay) as of December 2026. Only methods and RL papers appeared.
- No direct "prior dose" moderator estimates from HeartSteps were found. The claim that more recent prompts weaken the next one is reasoning from RL papers and author statements, not a published estimate.

---

## 2. Other MRTs and studies: prompt frequency, receptivity, habituation, prompts per day, snooze

### Takeaway
Notifications reliably raise short-term engagement: about 3.5 times the chance of opening the app within the hour in Drink Less. They do not, by themselves, sustain long-term engagement. Receptivity depends on context (time and day, phone use, battery, activity, location) and on the person. Machine-learning timing improved receptivity by up to about 36–40% over random timing. I found no rigorous evidence for an "optimal number of prompts per day" or for snooze behavior.

### Cited Findings
- Drink Less MRT (Bell et al. 2023, JMIR mHealth uHealth): over 30 days, a daily 8 PM randomization assigned no notification 40%, standard message 30% or new message 30%. 566 users were analyzed. A notification raised the probability of opening the app within 1 hour with RR 3.52 (95% CI 2.91–4.25). The effect did not decay significantly: 0.993 per day (95% CI 0.975–1.012). — [Bell et al. 2023 (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10337295)
- In the same trial, standard and new messages worked about equally (RR 3.66 vs 3.39). A notification the previous day was associated with an 11% smaller effect of the standard message, but this was not significant (RR ratio 0.889, 95% CI 0.60–1.31). The new-message effect was stable. The study was underpowered for moderators. — [Bell et al. 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10337295)
- Long term: median time to disengagement was 11 days with standard notifications and 11 days in the MRT, vs 7 days with none (log-rank P = .42, ns). Notifications help in the moment but did not significantly sustain engagement. — [Bell et al. 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10337295)
- A workplace wellbeing app MRT (JMIR mHealth 2018): 1,255 users over 89 days were randomized at 1 of 6 daily times to receive or not receive a tailored push. Sending a push was associated with more engagement. — [PMC6293241](https://pmc.ncbi.nlm.nih.gov/articles/PMC6293241)
- Künzler et al. 2019 (IMWUT): a 6-week study of 189 participants using the Ally chatbot coach for physical activity. Age, personality and device type were associated with overall receptivity. In the moment, day/time, phone battery, phone interaction, physical activity and location were associated with receptivity. The authors suggest receptivity may relate to reaching activity goals, but frame this as speculative. — [Künzler et al. 2019 project page](https://cs.dartmouth.edu/dfk/research/kunzler-receptivity/index.html) (full PDF unavailable when I checked, so this is from the abstract and summaries)
- Mishra et al. 2021 (IMWUT, Distinguished Paper): in Ally+, static and adaptive machine-learning receptivity models were compared with random timing. The arXiv abstract says "up to a 40% improvement in receptivity"; the Dartmouth summary says "up to 36%". Receptivity to the adaptive model's messages rose over the course of the study. — [arXiv 2011.08302](https://arxiv.org/abs/2011.08302); [Dartmouth highlight](https://www.cs.dartmouth.edu/dfk/research/mishra-receptivity-highlight/index.html). The 36% vs 40% figures conflict between versions.
- Notification burden: Pielot et al. found stress correlates positively with receiving more notifications, without showing that notifications cause it. — reported in a [notification systems survey (arXiv 1711.10171)](https://arxiv.org/pdf/1711.10171) and in Pielot & Rello's push-free intervention work
- Interruptibility depends strongly on how engaged the user is in the current task. — [Mehrotra & Musolesi survey, arXiv 1711.10171](https://arxiv.org/pdf/1711.10171)

### Inferences
- For this app: the response options already work as a receptivity sensor. A response within N minutes counts as receptive; snooze or ignore counts as not receptive. Logging response latency by hour, weekday and phone state lets the app thin prompts in hours with low receptivity, the way Ally+ learned timing.
- The Drink Less results suggest that rotating message text does not by itself prevent habituation. The prompt's meaning (curiosity, a new question) and its timing may matter more than wording.
- Reasonable design rules, extrapolated rather than proven: back off after consecutive ignores (for example, skip the next 1–2 hours after 2 ignores in a row), keep "rest" hours with no prompt, and treat snooze as a signal rather than a failure.

### Gaps
- I found no trial that directly varied prompts per day (for example 2 vs 6 vs 11) for physical activity and measured fatigue. The "optimal number" remains unknown.
- No peer-reviewed evidence on how snooze buttons affect habituation or adherence was found.
- No direct evidence comparing user-chosen and system-chosen prompt times, or "choice" prompts such as 1 min vs 3 min options, was retrieved in this session.

---

## 3. Design patterns: user vs system choice, rotation, thinning, tailoring

### Takeaway
The available evidence supports tailoring to context (location and availability), limiting dose, and personalizing timing with a learning algorithm. Evidence for rotating message content is weak: new and standard messages performed about the same.

### Cited Findings
- HeartSteps tailored suggestion content to location, weather, time of day and weekday, and used availability rules (no prompt while driving or walking, or just after activity). — [Klasnja et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6401341)
- HeartSteps authors recommended reinforcement learning to personalize timing and frequency to reduce habituation and burden. HeartSteps V2 then implemented an RL algorithm that accounts for the delayed cost of sending. — [Klasnja et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6401341); [arXiv 1909.03539](https://arxiv.org/pdf/1909.03539)
- Machine-learning receptivity timing beat random timing by up to about 36–40%. — [Mishra et al. 2021](https://arxiv.org/abs/2011.08302)
- A new message vs the same message every day made little difference in app opening (RR 3.39 vs 3.66). — [Bell et al. 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10337295)

### Inferences
- "Thinning" (sending fewer prompts when ignored) has no direct trial evidence in my sources. It is still consistent with the RL framing that each send has a future cost, and with the receptivity findings.

### Gaps
- No primary trials on user-chosen vs system-chosen schedules, or on "choice" prompts, were retrieved.

---

## 4. Personal informatics: stage models, lived informatics, insights, spurious correlations, reflection

### Takeaway
People move through tracking stages, but in real use they also lapse and resume. A good design treats lapses as normal and supports re-entry. Automatic correlation insights can show patterns that time-series graphs do not, and patterns are highly individual. With many variables, though, they quickly cause information overload and spurious findings, so filtering and context matter. Insight types commonly found: trend, comparison, correlation, data summary, distribution and outlier.

### Cited Findings
- Li, Dey & Forlizzi 2010 (CHI) define five stages: preparation, collection, integration, reflection and action, with barriers in each stage that carry forward to later ones. Their later work split reflection into "discovery" and "maintenance" phases. — [Li et al. 2010 PDF](https://courses.cs.washington.edu/courses/cse440/15au/readings/PersonalInformatics-Li2010.pdf); [Ian Li publications](https://ianli.owlstown.net/publications/17-a-stage-based-model-of-personal-informatics-systems)
- Epstein, Ping, Fogarty & Munson 2015 (UbiComp), "A Lived Informatics Model of Personal Informatics": based on surveys of 105, 99 and 83 trackers (activity, finances, location) and 22 interviews. It covers deciding to track and choosing a tool, then collection, integration and reflection happening together, and lapsing and possibly resuming. Lapses include forgetting, intentionally skipping and suspending tracking. People who return may resume with the same tool or pick a new one. — [Epstein et al. 2015 PDF](https://my.eng.utah.edu/~cs5540/au16/readings/PersonalInformatics-Epstein2015.pdf); [Self Research library summary](https://library.selfresearch.org/research/a-lived-informatics-model-of-personal-informatics/)
- Epstein et al. argue that real use does not follow the strict stage divisions of Li et al. — cited in search summaries of [Epstein et al. 2015](https://my.eng.utah.edu/~cs5540/au16/readings/PersonalInformatics-Epstein2015.pdf)
- Health Mashups, the PervasiveHealth 2012 paper (Tollmar, Bentley & Viedma, "Mobile Health Mashups"), and the full journal version (Bentley et al. 2013, ACM TOCHI 20(5):30): the system finds statistically significant correlations across weight, sleep, steps, calendar, location, weather, pain and food, and presents them in natural language in a mobile widget. — [dblp](https://dblp.org/rec/journals/tochi/BentleyTSLJRPCW13.html); [Crossref](https://api.crossref.org/works/10.1145%2F2503823)
- In a 90-day study of 60 participants, the correlation insights gave users new understanding of systematic trends that they could not get from manufacturers' time-series graphs. Wellbeing–context relationships were highly individual. — [Quantified Self blog by the authors](https://quantifiedself.com/blog/health-mashups-helping-people-find-long-term-trends-between-wellbeing-and-activities-in-their-lives/)
- In the first month, before the system showed cross-sensor insights, no participant reported insights across sensors or time scales. Once the system showed them in the second month, they did. — [Quantified Self blog](https://quantifiedself.com/blog/health-mashups-helping-people-find-long-term-trends-between-wellbeing-and-activities-in-their-lives/)
- Jones & Kelly 2018 (Human–Computer Interaction journal), "Dealing with Information Overload in Multifaceted Personal Informatics Systems": 20 participants used Exist for 3 months. With 20 variables there are up to 190 pairwise correlations, so the authors propose automated filtering to avoid overload and surface interesting insights. DOI 10.1080/07370024.2017.1302334. — [Univ. Melbourne record](https://findanexpert.unimelb.edu.au/scholarlywork/1283006-dealing-with-information-overload-in-multifaceted-personal-informatics-systems); [Bath research portal](https://researchportal.bath.ac.uk/en/publications/dealing-with-information-overload-in-multifaceted-personal-inform/) (full text 403. I could not verify which insight types users valued.)
- Choe, Lee & schraefel 2015 (IEEE CG&A) and Choe et al. 2017 (PervasiveHealth, "Understanding Self-Reflection", N = 11, Visualized Self): insight types include trend, comparison, correlation, data summary, distribution and outlier. Design implications include flexible data selection and filtering, comparison, and combining system-driven with user-driven insights. — [Microsoft Research page](https://www.microsoft.com/en-us/research/publication/understanding-self-reflection-people-reflect/); [presentation slides](https://terpconnect.umd.edu/~choe/download/PervasiveHealth-2017-Choe-VisualizedSelf-Presentation.pdf) (the full paper PDF returned 404, so per-type percentages are not verified)

### Inferences
- The weekly mosaic insights fit the Choe taxonomy. Best hour and weekday patterns are comparisons or distributions. Exercise combinations are correlations or co-occurrence. Progress projection is a trend. Re-entry time after gaps is a lapse/resume metric, which lines up directly with Epstein's lived informatics.
- Spurious correlation risk: with 11 prompts a day, several exercise types and weekday × hour cells, the number of comparisons grows fast (Jones & Kelly: 190 pairs from 20 variables). Mitigations: minimum sample sizes, show uncertainty or "n days", prefer stable patterns over 2+ weeks, cap at 1–3 insights per week, and phrase findings as hypotheses to test ("¿probamos…?").
- Treat re-entry after a gap as a celebrated event ("volviste en X días; la vez anterior fueron Y"), not as a broken streak. This matches the evidence that lapsing is normal.

### Gaps
- Primary evidence on what makes an insight valuable vs trivial (novelty, actionability, surprise) could not be extracted from Jones & Kelly 2018 or Choe 2017 full texts in this session.
- The Health Mashups TOCHI outcome data on behavior change itself, beyond self-understanding, was not verified.

---

## 5. Weekly summary or insight reports and adherence

### Takeaway
I found no randomized trial that isolates the effect of a weekly summary or insight report on adherence to physical activity tracking. Weekly feedback appears inside multi-component interventions, but its separate contribution is unknown.

### Cited Findings
- Weekly emails giving feedback on self-weighing and tracker wear have been used as components in weight-loss trials (for example SNAP-E). — [JMIR 2022 (e30673)](https://www.jmir.org/2022/1/e30673/XML)
- In a large adaptive-goals trial, weekly and daily adaptive goal arms had nearly identical tracker-wear adherence over 6 months (about 133–134 days). — [ClinicalTrials.gov NCT04922216](https://clinicaltrials.gov/study/NCT04922216)
- Health Mashups indirectly suggests that periodic presentation of cross-data insights produces insights users don't generate on their own. — [Quantified Self blog](https://quantifiedself.com/blog/health-mashups-helping-people-find-long-term-trends-between-wellbeing-and-activities-in-their-lives/)

### Inferences
- A weekly mosaic is reasonable as a reflection moment that complements the in-the-moment prompts. Evidence that it improves adherence by itself is absent. The app could test this on one user with an N-of-1 design, for example alternating weeks with and without the mosaic.

### Gaps
- No RCT or MRT specifically testing weekly insight reports vs none on physical-activity adherence was found.
- No evidence was found on Loop Habit Tracker history or how habit-strength displays affect behavior.
