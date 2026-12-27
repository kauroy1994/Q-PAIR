# QBranch experimental guide

[Project home](README.md) · [Open the interactive figures](https://kauroy1994.github.io/question-guided-world-models/#results)

QBranch is the framework for constructing and querying a symbolic world model. The state maintained by QBranch consists of a knowledge graph, a log of open questions and an index linking answered questions to supporting facts. The manuscript distinguishes an **open question** about missing information from an **answered question** that provides a search key for a fact already present. A model can generate both types while reading the same passage.

## 1. Prediction of later evidence

For each question the model issues, a matched alternative concerns the same entity and an applicable relation. A question counts as fulfilled when a later graph entry supplies the answer. The difference between the two fulfillment rates is the gap, expressed in percentage points. The 8,366 fresh pairs produce the following results.

| Collection | Issued | Alternative | Gap [95% interval] |
| --- | ---: | ---: | ---: |
| News | 11.9% | 10.5% | +1.4 [−0.5, +3.3] |
| MuSiQue | 10.7% | 11.0% | −0.3 [−1.7, +1.2] |
| 2WikiMultiHopQA | 13.8% | 12.1% | +1.7 [+0.1, +3.3] |

The equal-weight mean is +0.9 points. Excluding answers that repeat the subject or link it to itself gives +1.3 points. Requiring a previously unseen association with the subject gives +1.9 points.

## 2. Influence on acquisition

The model processes 609 news articles in publication order twice. One condition includes earlier facts and open questions in the extraction instructions. The reference condition omits both. This comparison uses batches 1–8 and excludes self-references, which explains why the starting gap differs from the full news result above.

| Scoring graph | Reference gap | Gap with history | Change [95% interval] |
| --- | ---: | ---: | ---: |
| Each reading’s own graph | 2.9 | 7.9 | +5.0 [+1.5, +8.7] |
| Same reference graph | 2.9 | 1.7 | −1.2 [−3.6, +1.4] |

Holding the graph fixed limits the influence of extraction on the evaluation. The contrast is consistent with prior context guiding which evidence enters the graph. The intervention supplies facts and questions together.

## 3. Retrieval through answered questions

Indexed QBranch searches both facts and answered questions. Both retrieval configurations use the same graph and can follow shared entities across views. Adding a second index over questions answered in each source passage gives the search another route to the same facts. The reader answers 1,000 independent questions per benchmark. The comparison uses the **QBranch with fact index only** and **QBranch with question index** rows in [accuracy.csv](docs/data/accuracy.csv). The history condition changes the construction process as well.

## 4. Integration across relation views

A view contains the facts assigned to one of 12 clusters of relation names. Eligible joins connect facts through an entity occurring in at most 60 facts. The shared entity can appear on either side of either fact. Search begins with the same candidate facts.

- **No join** retains the initial candidates.
- **Separate views** permits one-hop expansion within each seed’s relation group.
- **Merged views** permits one-hop expansion across groups at query time.

The study ranks the resulting evidence for the reader, allowing up to 25 facts and five passages. A linked example has a graph connection among all annotated supporting passages. Membership is determined by the graph, independently of whether retrieval finds those passages.

| Difference in accuracy | MuSiQue | 2WikiMultiHopQA |
| --- | ---: | ---: |
| Merged − separate, all | +1.1 [−0.8, +2.9] | +2.6 [+1.1, +4.1] |
| Merged − separate, linked | +4.6 [+1.6, +7.8] | +3.6 [+1.1, +6.1] |
| Merged − no join, all | +1.1 [−0.8, +3.0] | +4.3 [+2.6, +6.0] |
| Merged − no join, linked | +4.1 [+0.9, +7.2] | +7.5 [+4.6, +10.4] |
| Merged − no join under a plan, all | +0.9 [−0.9, +2.7] | −0.8 [−2.0, +0.4] |
| Add offline paths to merged, all | −0.7 [−2.2, +0.8] | 0.0 [−0.9, +1.0] |

The linked subsets contain 367 MuSiQue and 495 2Wiki questions. The plan uses earlier answers in later searches and compares expansion with no expansion under that same plan. Precomputing paths is tested against the query-time merge. Both sets of intervals include zero.

### Interactive illustration

[Try the two-document example](https://kauroy1994.github.io/question-guided-world-models/#demo). The book review supplies a fixed seed. The selected biography fact changes when the reader toggles the earlier question. A search in the authorship view alone cannot reach the biographical entry. Enabling a join exposes the second fact. If the recorded relation is education, the birthplace remains unresolved. The example fixes the extraction choices to make the mechanisms observable. The original experiments use model-generated extractions and ranked retrieval.

## 5. Selection using generated questions

The indexed QBranch graph and directly extracted triples supply two sources of generated questions. On MuSiQue the advantage of indexed QBranch is +9.8 points for its own 600 questions and −7.0 points on 200 questions from the triple graph. Independent benchmark questions give +3.6 points. On 2Wiki the corresponding figures are +6.5, +1.5 and +2.6 points.

For the ten-system ranking, Spearman correlations with independent questions are 0.14 on MuSiQue and 0.78 on 2Wiki. The study specifies at least 12 agreements in 16 decisions with no opposed choices. Nine decisions agree, six involve an unresolved comparison, and one favors opposite systems.

## Data provenance and scope

The tables transcribe aggregate values from the working manuscript, Results §§7.1–7.5. The [effects CSV](docs/data/estimates.csv) stores research question, contrast, corpus, sample, estimate, lower bound and upper bound. A blank sample indicates that the linked-versus-all distinction does not apply. The label 2Wiki denotes 2WikiMultiHopQA. All effects are percentage points. The accuracy table contains percentages.

The analysis script computes contrasts from the reported accuracy rows and classifies reported intervals relative to zero. The paired estimates in the manuscript were calculated before rounding. Exact intervals require per-question data and are supplied as reported. To check a change, run `node --test`, then select each question and comparison in the browser. Keep both CSV files in the current simple format without embedded commas.
