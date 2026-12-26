# AI news: how to add an update

Page: `ai-news/index.html`. Checked every day at 1 PM (NZ time).

## Topics and where to look

| `data-topic` | Topic | Check first |
|---|---|---|
| `agents` | Agentic AI and autonomous agents | https://developers.openai.com/api/docs/changelog, https://www.anthropic.com/engineering, https://www.anthropic.com/news, https://antigravity.google/docs/changelog/ |
| `mcp` | MCP | https://blog.modelcontextprotocol.io/, https://modelcontextprotocol.io/development/roadmap |
| `rag` | Advanced RAG | https://arxiv.org/list/cs.IR/recent, https://www.llamaindex.ai/blog |
| `memory` | AI memory and context engineering | https://www.anthropic.com/engineering, https://developers.openai.com/api/docs/changelog |
| `orchestration` | Agent orchestration and frameworks | https://docs.langchain.com/oss/python/releases/changelog, https://devblogs.microsoft.com/agent-framework/, version dates on https://pypi.org |
| `security` | AI security and governance | https://genai.owasp.org/, https://aws.amazon.com/security/security-bulletins/, https://nvd.nist.gov, https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai |
| `serving` | LLM inference and model serving | https://vllm.ai/blog, https://www.lmsys.org/blog |

Then search the web for each topic, limited to the days since the last update.
News sites and weekly round-ups are for finding stories only.

## Choosing stories

- One to four stories per update. A topic with no real news gets no story, and a
  day with no real news gets no update. Leave the page and its date alone.
  Never fill a gap with something minor or old.
- Pick what changes a developer's work: a release that breaks things, a serious
  security flaw, a new capability people can use, a rule that now applies.
- Skip funding, rumours, opinion, vendor benchmarks and sponsored posts.
- No repeats. A follow-up needs a new fact.

## Writing a story

- Open the original source and read it before writing. If it can't be read,
  use a second reliable source, or leave the story out.
- Copy the markup of an existing `<article class="story">`.
- Headline says what happened. Two to four plain sentences on what changed, then
  "What to do" with a real action. Use your own words, never copied text.
- If one of our guides explains the topic, link to it before the source line, such as
  `/ai-guides/build-an-mcp-server/` for MCP or `/ai-guides/rag-or-long-context/` for RAG.
- Date is the date of the event at the source. Check version numbers on PyPI or
  the vendor's page.
- Say so when a paper is a preprint or a number is the vendor's own claim.
- No author name on news, and no ads on this page.

## Adding the update

1. Add a new `<section class="update">` above the last one, headed with the NZ date.
2. Change the "Updated" date at the top of the page.
3. On a Monday, change the question of the week (see below).
4. Keep the last 14 updates on the page. Move older ones to
   `ai-news/YYYY-MM/index.html`, link that page from the bottom of the news
   page, and add it to `sitemap.xml`.
5. Open every link. Look at the page at desktop and phone width.
6. Open a pull request. Merging publishes the site, so the owner decides.

## Question of the week

The grey section with `id="question"`. It answers one big question that readers
are asking, and changes even when there are no new stories.

- Change it on the first Monday run after it has been up for at least six days.
- Choose a question about one of the seven topics that people are really asking
  now. Recent stories are a good hint. Don't use the same topic two weeks in a row.
  If no question has good evidence behind it, keep the current one another week.
- Ask it as a reader would, such as "Do I need more than one agent?". Answer it in
  the first sentence, then give two or three points with sources, then "Our advice".
  Keep it under 220 words. Read every source first, and say when a number is a
  vendor's own or a paper is a preprint.
- Link to a matching guide if we have one.
- Change the "This week's question" link at the top of the page, and the "Answered" date.
- Move the old question to "Earlier questions", newest first, as a `<details>` with
  a short `id`. Keep its "Answered" or "Last checked" date. Keep `id="rag"`, because
  our RAG guide links to it.
- Keep the last eight earlier questions. When one has a full guide, it can go sooner,
  as long as nothing on the site still links to it.

### Keeping the answers up to date

Every daily run checks the current question and all the earlier ones, even when
there are no new stories.

1. For each question, search for new evidence since its last date, using the list below.
   Also ask whether any of today's stories bear on it.
2. Read the source. It counts if it changes the answer, puts a limit on it, or is
   clearly stronger or newer than what we cite. More of the same doesn't count.
3. If it counts, change the answer and its sources, and take out anything that is no
   longer true. Keep the 220-word limit, so replace weaker evidence rather than add to it.
4. Under the "Answered" line, add
   `<p class="src"><strong>Updated <time>DATE</time>:</strong> what changed.</p>`.
   Say plainly if the answer itself is now different. Keep only the latest note.
5. If the change also affects a guide, such as the RAG guide, say so in the pull
   request and the message to the owner. Don't edit the guide in the same pull request.
6. If nothing counts, leave the page alone. Don't change a date just because you looked.

| Question (`id`) | Look for |
|---|---|
| Does your AI agent need memory? (`question`) | Tests of agents with and without memory, simple against complex memory systems, wrong or stale notes, new memory features from model providers |
| Is RAG still worth using? (`rag`) | Agentic search against plain RAG, long context against RAG, cost and caching prices, anything presented as a replacement |

Add a row when the question changes, and keep the `id` column right when one moves
to "Earlier questions". Remove the row when a question leaves the page.
