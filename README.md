<div align="center">
  <a href="https://kauroy1994.github.io/question-guided-world-models/"><img src="docs/world.png" width="310" alt="An open book connects a university and a coastal town"></a>
  <h1>How Questions Guide Evidence Acquisition and Integration in Symbolic World Models</h1>
  <strong>Aniruddha Chattopadhyay · Ashraf Abdul-Muumin · Kaushik Roy</strong><br>
  PVX Partners &nbsp; · &nbsp; The University of Alabama<br><br>
  <a href="https://kauroy1994.github.io/question-guided-world-models/"><strong>Project website</strong></a> &nbsp; · &nbsp;
  <a href="https://kauroy1994.github.io/question-guided-world-models/#demo">Interactive demo</a> &nbsp; · &nbsp;
  <a href="https://kauroy1994.github.io/question-guided-world-models/#results">Explore results</a> &nbsp; · &nbsp;
  <a href="METHODS.md">Experimental guide</a> &nbsp; · &nbsp;
  <a href="docs/citation.bib">BibTeX</a>
</div>

## QBranch

**QBranch** is a framework for learning and using symbolic world models from successive documents. A language model generates open questions about missing information. Those questions can guide the extraction of facts from later passages. QBranch indexes recorded facts by questions their passages answer and uses shared entities to connect facts across relation views.

## Research question

A prediction can influence which facts a language model extracts from later documents. The resulting graph may agree with the prediction because the model anticipated the evidence, because the prediction directed extraction, or because both mechanisms contributed. The study evaluates these explanations on a common graph and examines how the model retrieves and combines the resulting facts.

This repository contains the interactive research companion, a deterministic illustration of graph search, and analysis of the manuscript’s aggregate results. The original model runs, document collections and per-question predictions are outside this release.

## Main comparisons

| Question | Comparison | Finding |
| --- | --- | --- |
| Prediction | Issued questions versus matched alternatives | Mean advantage of 0.9 percentage points across three collections |
| Acquisition | Change with prior context on news | +5.0 points on each reading’s own graph and −1.2 on a common graph |
| Indexing | Indexed QBranch versus QBranch with only the fact index | +2.9 points on MuSiQue and +2.7 on 2WikiMultiHopQA |
| Integration | Join across relation views versus search within each view | +4.6 and +3.6 points on questions with connected evidence |
| Evaluation | Vary the graph used to generate questions | A 16.8-point shift in the MuSiQue comparison reverses the ranking |

Across **all** questions, joining views gives +1.1 points [−0.8, +2.9] on MuSiQue and +2.6 [+1.1, +4.1] on 2WikiMultiHopQA. See the [guide](METHODS.md) for the comparison under a plan and the test of precomputed paths.

## Run locally

Use Node.js 18 or later. The site and scripts require no package installation, model credentials or external data services.

```sh
git clone https://github.com/kauroy1994/question-guided-world-models.git
cd question-guided-world-models
node --test
node scripts/report.mjs
node scripts/serve.mjs
```

Visit [localhost](http://127.0.0.1:8080/) in a browser. The site loads its CSVs over HTTP. Stop the server with Ctrl+C.

### Browser checks

The [compatibility workflow](https://github.com/kauroy1994/question-guided-world-models/actions/workflows/check.yml) runs the local site in Chromium, Firefox and WebKit at widths of 320, 390, 768, 1024 and 1440 pixels. It checks the illustration, graph states, reported effects, question-set filters, table and page width. On phone and desktop layouts it compares all three downloads byte for byte with the source files. The browser suite is separate from the dependency-free unit tests.

To run one browser locally with Node.js 22 on a supported host, use the following commands. Substitute `firefox` or `webkit` for `chromium` to change engines.

```sh
npm install --no-save --no-package-lock --ignore-scripts playwright@1.56.1
npx playwright install chromium
node scripts/browser-check.mjs chromium
```

## Repository map

| Resource | Purpose |
| --- | --- |
| [Graph model](docs/model.mjs) | Retrieve eligible neighbors through a shared entity |
| [Interactive graph](docs/scene.mjs) | Render the fictional book and biography in two layouts |
| [Website](docs/index.html) · [Controls](docs/app.mjs) | Explore five research questions and six view comparisons |
| [Effect estimates](docs/data/estimates.csv) | 24 reported estimates and 95% intervals |
| [Answer accuracy](docs/data/accuracy.csv) | Eight evidence conditions on two benchmarks |
| [Analysis](scripts/report.mjs) | Derive gains, summarize intervals and enumerate demo states |
| [Tests](test/study.test.mjs) | Check search behavior, effect sizes and data integrity |

## Citation

```bibtex
@misc{chattopadhyay_question_guided,
  title = {How Questions Guide Evidence Acquisition and Integration in Symbolic World Models},
  author = {Chattopadhyay, Aniruddha and Abdul-Muumin, Ashraf and Roy, Kaushik},
  year = {2026},
  note = {Research manuscript},
  url = {https://kauroy1994.github.io/question-guided-world-models/}
}
```

The citation refers to a working manuscript. Research support was provided by the MIND Lab at The University of Alabama.
