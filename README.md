<div align="center">
  <a href="https://kauroy1994.github.io/Q-PAIR/"><img src="docs/world.png" width="310" alt="An open book connects a university and a coastal town"></a>
  <h1>Q-PAIR: <ins>Q</ins>uestions as <ins>P</ins>redictions for <ins>A</ins>cquiring and <ins>I</ins>ntegrating <ins>R</ins>elational Evidence in Symbolic World Models</h1>
  <strong>Aniruddha Chattopadhyay · Ashraf Abdul-Muumin · Kaushik Roy</strong><br>
  PVX Partners &nbsp; · &nbsp; The University of Alabama<br><br>
  <a href="https://kauroy1994.github.io/Q-PAIR/"><strong>Project website</strong></a> &nbsp; · &nbsp;
  <a href="https://kauroy1994.github.io/Q-PAIR/#demo">Interactive demo</a> &nbsp; · &nbsp;
  <a href="https://kauroy1994.github.io/Q-PAIR/#results">Explore results</a> &nbsp; · &nbsp;
  <a href="METHODS.md">Experimental guide</a> &nbsp; · &nbsp;
  <a href="docs/citation.bib">BibTeX</a>
</div>

## Multi-hop question answering with Q-PAIR

**Where was the author of *North Harbor* born?** A book review identifies Mira Vale as the author. Her biography names her birthplace, Linton, and the city where she studied, Eastport. The user names only the novel. To answer, the agent must record the right fact and connect it to the book through Vale.

Q-PAIR uses a language model’s own questions to guide learning as it builds a symbolic world model from successive documents. To answer users’ questions, the model integrates evidence across passages by linking facts that share an entity. The [interactive example](https://kauroy1994.github.io/Q-PAIR/#demo) illustrates three steps.

| Step | What the model does | What the example tests |
| --- | --- | --- |
| **Prediction** | Asks “Where was Mira Vale born?” after reading the review. | Will a later passage reveal Vale’s birthplace? The prediction leaves the city unspecified. |
| **Evidence acquisition** | Uses the open question to help identify and record Vale’s birthplace when reading the biography. | Does the graph contain Vale’s birthplace or only her place of study? |
| **Integration across views** | Retrieves the authorship fact and follows Mira Vale from the authorship view to the birthplace view. | Can the reader connect *North Harbor* to Linton when the user omits Vale’s name? |

The review already answers “Who wrote *North Harbor*?” Q-PAIR indexes the authorship fact by this **answered question**. The **open question** about Vale’s birthplace guides evidence acquisition. Answering the **user’s question** requires integrating the authorship and birthplace facts.

**Try it.** Select *Search separately* with only the book as an initial match. Linton is recorded but unreachable from the authorship view. Include both initial matches and the answer becomes accessible even under separate search. Hide the earlier question to see why a join cannot recover a fact missing from the graph. These are fixed, fictional extractions for illustration.

## What the experiments distinguish

Greater agreement between predictions and recorded facts can reflect better anticipation or more selective evidence acquisition. We evaluate each reading’s predictions against its own graph and a common reference graph. We then use independently written multi-hop questions to test retrieval and integration across views on a fixed graph.

This repository contains the interactive research companion, a deterministic illustration of graph search, and analysis of the manuscript’s aggregate results. The original model runs, document collections and per-question predictions are outside this release.

## Main comparisons

| Question | Comparison | Finding |
| --- | --- | --- |
| Prediction | How often later graph entries answer the model’s open questions versus plausible alternatives about the same entities | Mean advantage of 0.9 percentage points across three collections |
| Evidence acquisition | Read the same 609 articles with and without earlier facts and open questions | The gap rises from 2.9 to 7.9 points on the respective graphs. On the graph built without prior context it changes from 2.9 to 1.7 points. |
| Retrieval | Index facts by the questions they answer in addition to searching the facts directly | +2.9 points on MuSiQue and +2.7 on 2WikiMultiHopQA |
| Integration across views | Follow shared entities across views versus searching each view separately | +4.6 points on MuSiQue and +3.6 on 2WikiMultiHopQA when shared entities connect the supporting passages |
| Evaluation | Vary the graph used to generate questions | A 16.8-point shift in the MuSiQue comparison reverses the ranking |

**What changed in the news experiment?** The gap measures how much more often later facts answer the model’s open questions than plausible alternatives about the same entities. The change is +5.0 points [95% interval +1.5, +8.7] when each reading supplies its own evidence and −1.2 [−3.6, +1.4] when both use the reference graph. The news results suggest that earlier questions help the model identify and record relevant facts. With the evidence held fixed, we find no clear improvement in prediction.

**What counts as a join?** We cluster relation names by semantic similarity into 12 views. Each fact belongs to one view, but an entity can appear in several. Both searches start with the same matches, which can span several views. Separate searches follow shared entities only within each match’s view. A cross-view join can follow the same entity into another view. Shared entities connect the supporting passages for 367 MuSiQue and 495 2WikiMultiHopQA questions.

Across **all** 1,000 independently written questions per benchmark, joining views gives +1.1 points [−0.8, +2.9] on MuSiQue and +2.6 [+1.1, +4.1] on 2WikiMultiHopQA. See the [guide](METHODS.md) for the comparison under a plan and the test of precomputed paths.

## Run locally

Use Node.js 18 or later. The site and scripts require no package installation, model credentials or external data services.

```sh
git clone https://github.com/kauroy1994/Q-PAIR.git
cd Q-PAIR
node --test
node scripts/report.mjs
node scripts/serve.mjs
```

Visit [localhost](http://127.0.0.1:8080/) in a browser. The site loads its CSVs over HTTP. Stop the server with Ctrl+C.

### Browser checks

The [compatibility workflow](https://github.com/kauroy1994/Q-PAIR/actions/workflows/check.yml) runs the local site in Chromium, Firefox and WebKit at widths of 320, 390, 768, 1024 and 1440 pixels. It checks the illustration, graph states, reported effects, question-set filters, table and page width. On phone and desktop layouts it compares all three downloads byte for byte with the source files. The browser suite is separate from the dependency-free unit tests.

To run one browser locally with Node.js 22 on a supported host, use the following commands. Substitute `firefox` or `webkit` for `chromium` to change engines.

```sh
npm install --no-save --no-package-lock --ignore-scripts playwright@1.56.1
npx playwright install chromium
node scripts/browser-check.mjs chromium
```

## Repository map

| Resource | Purpose |
| --- | --- |
| [Graph model](docs/model.mjs) | Compare initial matches and eligible neighbors through a shared entity |
| [Interactive graph](docs/scene.mjs) | Render the fictional book and biography in two layouts |
| [Website](docs/index.html) · [Controls](docs/app.mjs) | Explore five research questions and six view comparisons |
| [Effect estimates](docs/data/estimates.csv) | 24 reported estimates and 95% intervals |
| [Answer accuracy](docs/data/accuracy.csv) | Eight evidence conditions on two benchmarks |
| [Analysis](scripts/report.mjs) | Derive gains, summarize intervals and enumerate demo states |
| [Tests](test/study.test.mjs) | Check search behavior, effect sizes and data integrity |

## Citation

```bibtex
@misc{chattopadhyay_qpair,
  title = {{Q-PAIR}: Questions as Predictions for Acquiring and Integrating Relational Evidence in Symbolic World Models},
  author = {Chattopadhyay, Aniruddha and Abdul-Muumin, Ashraf and Roy, Kaushik},
  year = {2026},
  note = {Research manuscript},
  url = {https://kauroy1994.github.io/Q-PAIR/}
}
```

The citation refers to a working manuscript. Research support was provided by the MIND Lab at The University of Alabama.
