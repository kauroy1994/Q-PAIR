# Q-PAIR experimental guide

[Project home](README.md) · [Open the interactive figures](https://kauroy1994.github.io/Q-PAIR/#results)

## From the model’s questions to the user’s question

In multi-hop question answering, the user may name a book while the passage containing the answer names only its author. Q-PAIR builds a knowledge graph from successive passages. It logs open questions as predictions and indexes recorded facts by the questions they answer. A shared entity, such as the author, links facts across views.

| Question | When it arises | How it is used |
| --- | --- | --- |
| “Who wrote *North Harbor*?” | The review already gives the answer. | Index the authorship fact so a query can retrieve it. |
| “Where was Mira Vale born?” | The review leaves the city unknown. | Predict that a later passage will reveal Vale’s birthplace. The question can guide evidence acquisition by prompting the extractor to record the city when it reads her biography. |
| “Where was the author of *North Harbor* born?” | A user asks about the book after the graph is built. | Follow Vale from the authorship view to the birthplace view to identify Linton. |

We check the model’s predictions against later graph entries and test how earlier questions influence evidence acquisition. We evaluate retrieval and integration across views using independently written multi-hop questions. A separate experiment generates test questions from paths in a completed graph to evaluate system selection.

## 1. Prediction of later evidence

The model predicts that a later passage will supply a value for a missing relation. A matched alternative asks about another plausible relation for the same entity, such as where Vale studied. We include a pair when the subject appears again in the scoring graph. A checker examines up to 30 ranked later facts involving that subject. A question counts as fulfilled if the checker finds an answer. A passage can contain the answer even if extraction or retrieval misses it. The difference between the two fulfillment rates is the gap, expressed in percentage points. The 8,366 fresh pairs produce the following results.

| Collection | Issued | Alternative | Gap [95% interval] |
| --- | ---: | ---: | ---: |
| News | 11.9% | 10.5% | +1.4 [−0.5, +3.3] |
| MuSiQue | 10.7% | 11.0% | −0.3 [−1.7, +1.2] |
| 2WikiMultiHopQA | 13.8% | 12.1% | +1.7 [+0.1, +3.3] |

The equal-weight mean is +0.9 points. Excluding answers that repeat the subject or link it to itself gives +1.3 points. Requiring a previously unseen association with the subject gives +1.9 points.

## 2. Prediction and evidence acquisition

The model processes 609 news articles in publication order twice, building a separate graph for each reading. Both policies receive the passage and a list of relation names. The reference policy withholds earlier facts and open questions. The history policy supplies up to 20 relevant facts and eight open questions from earlier batches and asks the extractor to record answers supported by the passage. This comparison uses batches 1–8 and excludes self-references, which explains why the starting gap differs from the full news result above.

| Scoring graph | Reference gap | Gap with history | Change [95% interval] |
| --- | ---: | ---: | ---: |
| Each reading’s own graph | 2.9 | 7.9 | +5.0 [+1.5, +8.7] |
| Same reference graph | 2.9 | 1.7 | −1.2 [−3.6, +1.4] |

The first row scores each reading’s questions and matched alternatives against its own graph. The second tests prediction by holding the evidence fixed. We check both sets against the graph built without earlier facts or open questions. This exploratory comparison shows no clear improvement in prediction. The larger gap on the model’s own graph suggests that prior context helps the model identify and record relevant facts. Changing the graph can also change which subjects recur and which questions qualify.

In separate news runs, supplying only earlier questions changes the gap on the model’s own graph by +7.1 points [+2.1, +12.8]. Supplying only earlier facts changes it by −1.3 [−3.6, +1.0].

## 3. Retrieval through answered questions

The model had already asked about at least one supporting fact for 9.7% of MuSiQue and 8.7% of 2WikiMultiHopQA questions. To test access to recorded facts, indexed Q-PAIR retrieves up to 15 direct fact matches and the facts supporting up to 15 matching answered questions. Both retrieval configurations use the same graph and can follow shared entities across views. Indexing facts by the questions they answer improves accuracy by 2.9 percentage points on MuSiQue and 2.7 on 2WikiMultiHopQA. The reader answers 1,000 independently written multi-hop questions per benchmark. The comparison uses the **Q-PAIR with fact index only** and **Q-PAIR with question index** rows in [accuracy.csv](docs/data/accuracy.csv). The history condition changes the construction process as well.

## 4. Evidence integration across views

We embed relation names and use frequency-weighted spherical k-means to form 12 clusters per graph. Each fact belongs to the view for its relation’s cluster. One entity can occur in several views. The partition stays fixed across search methods. Eligible joins connect facts through an entity occurring in at most 60 facts. The shared entity can appear on either side of either fact. All policies begin with the same initial matches (seeds), which can span many views.

- **No join** — The search retains only the initial matches.
- **Separate views** — The search follows shared entities only within each seed’s view.
- **Merged views** — The search can also follow shared entities into other views. Both searches expand one step from the same seeds.

The study ranks the resulting evidence for the reader, allowing up to 25 facts and five passages. A linked example has a graph connection among all annotated supporting passages. Membership is determined by the graph, independently of whether retrieval finds those passages.

| Difference in accuracy | MuSiQue | 2WikiMultiHopQA |
| --- | ---: | ---: |
| Merged − separate, all | +1.1 [−0.8, +2.9] | +2.6 [+1.1, +4.1] |
| Merged − separate, linked | +4.6 [+1.6, +7.8] | +3.6 [+1.1, +6.1] |
| Merged − no join, all | +1.1 [−0.8, +3.0] | +4.3 [+2.6, +6.0] |
| Merged − no join, linked | +4.1 [+0.9, +7.2] | +7.5 [+4.6, +10.4] |
| Merged − no join under a plan, all | +0.9 [−0.9, +2.7] | −0.8 [−2.0, +0.4] |
| Add offline paths to merged, all | −0.7 [−2.2, +0.8] | 0.0 [−0.9, +1.0] |

Joining views outperforms separate searches on both linked subsets, which contain 367 MuSiQue and 495 2Wiki questions. The plan uses earlier answers in later searches and compares expansion with no expansion under that same plan. Precomputing paths is tested against the query-time merge. Both sets of intervals include zero.

### Interactive illustration

[Try the two-document example](https://kauroy1994.github.io/Q-PAIR/#demo). With the review as the only initial match, the search needs a cross-view join to reach the biography through Mira Vale. Choose **Include both recorded facts as initial matches** and the birthplace, if recorded, becomes accessible under either policy. Hide the open question to substitute the education fact for the birthplace in this fictional example. Both policies then lack the birthplace. The demo fixes one fact per passage to illustrate possible outcomes. In the experiments the extractor can record multiple facts, and the reader receives ranked evidence.

## 5. Selection using generated questions

After ingestion, a question writer combines two facts from distinct passages, naming the starting entity while omitting the shared entity and the answer. The indexed Q-PAIR graph and directly extracted triples supply two sources of these generated questions. On MuSiQue the advantage of indexed Q-PAIR is +9.8 points for its own 600 questions and −7.0 points on 200 questions from the triple graph. Independent benchmark questions give +3.6 points. On 2Wiki the corresponding figures are +6.5, +1.5 and +2.6 points.

For the ten-system ranking, Spearman correlations with independent questions are 0.14 on MuSiQue and 0.78 on 2Wiki. The study specifies at least 12 agreements in 16 decisions with no opposed choices. Nine decisions agree, six involve an unresolved comparison, and one favors opposite systems.

## Data provenance and scope

The tables transcribe aggregate values from the working manuscript, Results §§7.1–7.5. The [effects CSV](docs/data/estimates.csv) stores research question, contrast, corpus, sample, estimate, lower bound and upper bound. A blank sample indicates that the linked-versus-all distinction does not apply. The label 2Wiki denotes 2WikiMultiHopQA. All effects are percentage points. The accuracy table contains percentages.

The analysis script computes contrasts from the reported accuracy rows and classifies reported intervals relative to zero. The paired estimates in the manuscript were calculated before rounding. Exact intervals require per-question data and are supplied as reported. To check a change, run `node --test`, then select each question and comparison in the browser. Keep both CSV files in the current simple format without embedded commas.
