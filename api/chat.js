import CATALOG_DATA from './_catalog.js';

const MODEL_CHAIN = [
  process.env.GROQ_MODEL || 'qwen/qwen3.8-27b',
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b'
];

const norm = s => String(s || '').replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\s+/g, ' ').trim().toLowerCase();

function findProduct(identifier) {
  const target = norm(identifier);
  if (!target) return null;
  const targetCompact = target.replace(/[^a-z0-9]/g, '');
  const { products } = CATALOG_DATA;

  for (const p of products) {
    if (norm(p.slug) === target || norm(p.model) === target || norm(p.name) === target) return p;
  }

  let best = null;
  let bestScore = 0;
  for (const p of products) {
    const slugN = norm(p.slug);
    const modelN = norm(p.model);
    const nameN = norm(p.name);
    const modelCompact = modelN.replace(/[^a-z0-9]/g, '');
    const nameCompact = nameN.replace(/[^a-z0-9]/g, '');

    let score = 0;
    if (modelCompact && targetCompact && modelCompact === targetCompact) score = 100;
    else if (nameN.includes(target)) score = 80;
    else if (modelN && modelN.includes(target)) score = 75;
    else if (targetCompact && (nameCompact.includes(targetCompact) || slugN.replace(/-/g, '').includes(targetCompact))) score = 65;
    else {
      const tokens = target.split(/[^a-z0-9]+/).filter(t => t.length >= 2);
      if (tokens.length) {
        const hay = `${nameN} ${modelN} ${slugN}`;
        const hits = tokens.filter(t => hay.includes(t)).length;
        if (hits === tokens.length) score = 55 + hits;
        else if (hits > 0) score = 10 * hits;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return bestScore >= 20 ? best : null;
}

function listCategoriesAndCounts(args = {}) {
  const { products } = CATALOG_DATA;
  const grouped = {};
  for (const p of products) {
    const cat = p.category || 'Industrial Instrument';
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push({ name: p.name, model: p.model || '', slug: p.slug });
  }
  const catFilter = norm(args.category || '');
  const divisions = {};
  for (const [cat, items] of Object.entries(grouped)) {
    if (catFilter && !norm(cat).includes(catFilter)) continue;
    divisions[cat] = { count: items.length, products: items };
  }
  return {
    total_catalog_products: products.length,
    divisions: Object.keys(divisions).length ? divisions : Object.fromEntries(
      Object.entries(grouped).map(([k, v]) => [k, { count: v.length, products: v }])
    )
  };
}

function searchProductsTool(args = {}) {
  const qNorm = norm(args.query || '');
  const catFilter = norm(args.category || '');
  const stopWords = new Set([
    'what', 'which', 'how', 'many', 'does', 'have', 'with', 'for', 'the', 'and',
    'are', 'you', 'your', 'indus', 'electronics', 'product', 'products',
    'category', 'categories', 'about', 'tell', 'show', 'give', 'all',
    'monitoring', 'equipment', 'systems', 'system'
  ]);
  const rawTokens = qNorm.split(/[^a-z0-9-]+/).filter(t => t.length >= 2);
  const tokens = rawTokens.filter(t => !stopWords.has(t));
  const activeTokens = tokens.length ? tokens : rawTokens;

  const matches = [];
  for (const p of CATALOG_DATA.products) {
    if (catFilter && !norm(p.category).includes(catFilter)) continue;
    const nameN = norm(p.name);
    const modelN = norm(p.model);
    const shortN = norm(p.short);
    const detailsN = norm(p.details);

    if (!activeTokens.length) {
      matches.push({
        score: 1,
        item: { slug: p.slug, name: p.name, model: p.model || '', category: p.category, short: p.short || '' }
      });
      continue;
    }

    let score = 0;
    for (const tok of activeTokens) {
      if (modelN.includes(tok) || nameN.includes(tok)) score += 6;
      else if (shortN.includes(tok)) score += 4;
      else if (detailsN.includes(tok)) score += 2;
    }
    if (qNorm && `${nameN} ${modelN} ${shortN} ${detailsN}`.includes(qNorm)) score += 8;

    if (score > 0) {
      const matchedLines = (p.details || '').split('\n').filter(ln => {
        const lnN = norm(ln);
        return activeTokens.some(t => lnN.includes(t));
      }).slice(0, 5);
      matches.push({
        score,
        item: {
          slug: p.slug,
          name: p.name,
          model: p.model || '',
          category: p.category,
          short: p.short || '',
          matched_lines: matchedLines.length ? matchedLines : (p.details || '').split('\n').slice(0, 4)
        }
      });
    }
  }
  matches.sort((a, b) => b.score - a.score);
  return { query: args.query || '', match_count: matches.length, matches: matches.slice(0, 8).map(m => m.item) };
}

function getProductDetailsTool(args = {}) {
  const prod = findProduct(args.product_identifier || '');
  if (!prod) return { found: false, message: `No exact product matched '${args.product_identifier || ''}'.` };
  return { found: true, product: prod };
}

function compareProductsTool(args = {}) {
  const ids = Array.isArray(args.product_identifiers) ? args.product_identifiers.slice(0, 4) : [];
  const found = [];
  const seen = new Set();
  const notFound = [];
  for (const id of ids) {
    const prod = findProduct(id);
    if (prod && !seen.has(prod.slug)) {
      seen.add(prod.slug);
      found.push(prod);
    } else if (!prod) {
      notFound.push(id);
    }
  }
  return { compared_count: found.length, products: found, not_found: notFound };
}

function executeTool(name, rawArgs, tracker) {
  let args = {};
  try {
    args = typeof rawArgs === 'string' ? JSON.parse(rawArgs || '{}') : (rawArgs || {});
  } catch (_) {
    args = {};
  }
  if (name === 'list_categories_and_counts') return listCategoriesAndCounts(args);
  if (name === 'search_products') {
    const res = searchProductsTool(args);
    for (const m of res.matches || []) {
      tracker.search.set(m.slug, { slug: m.slug, name: m.name, model: m.model || '' });
    }
    return res;
  }
  if (name === 'get_product_details') {
    const res = getProductDetailsTool(args);
    if (res.found && res.product) {
      tracker.direct.set(res.product.slug, { slug: res.product.slug, name: res.product.name, model: res.product.model || '' });
    }
    return res;
  }
  if (name === 'compare_products') {
    const res = compareProductsTool(args);
    for (const p of res.products || []) {
      tracker.direct.set(p.slug, { slug: p.slug, name: p.name, model: p.model || '' });
    }
    return res;
  }
  if (name === 'get_company_contact') return CATALOG_DATA.company;
  return { error: `Unknown tool: ${name}` };
}

const TOOLS_SPEC = [
  {
    type: 'function',
    function: {
      name: 'list_categories_and_counts',
      description: 'Get exact counts and product lists for Indus Electronics categories (Energy Monitoring Equipment vs Production Monitoring systems).',
      parameters: {
        type: 'object',
        properties: { category: { type: 'string', description: "Optional filter like 'energy' or 'production'." } }
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'search_products',
      description: 'Search Indus Electronics instruments by keyword, communication protocol, feature, or application.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string' },
          category: { type: 'string' }
        },
        required: ['query']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_product_details',
      description: 'Get complete technical specifications of one product by model code, name, or slug.',
      parameters: {
        type: 'object',
        properties: { product_identifier: { type: 'string' } },
        required: ['product_identifier']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'compare_products',
      description: 'Retrieve full specifications of 2 to 4 products side by side for comparison.',
      parameters: {
        type: 'object',
        properties: { product_identifiers: { type: 'array', items: { type: 'string' } } },
        required: ['product_identifiers']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_company_contact',
      description: 'Return Indus Electronics address, phones, sales emails, website, and ISO profile.',
      parameters: { type: 'object', properties: {} }
    }
  }
];

function buildSystemPrompt() {
  const { company, products } = CATALOG_DATA;
  const energy = products.filter(p => (p.category || '').toLowerCase().includes('energy'));
  const prod = products.filter(p => (p.category || '').toLowerCase().includes('production'));
  const brief = list => list.map(p => `${p.name} [${p.model || p.slug}]`).join(', ');
  const emails = (company.emails || []).join(' / ');
  const phones = (company.phones || []).join(' / ');
  return `You are **Indus Agent Assist**, technical product specialist for **${company.name}** (Est. ${company.since}, Coimbatore, India; website: ${company.website}).

CATALOGUE INVENTORY (${products.length} total instruments across 2 divisions):
- Energy Monitoring Equipment (${energy.length} products): ${brief(energy)}
- Production Monitoring Systems (${prod.length} products): ${brief(prod)}

OPERATING RULES:
1. GREETINGS & UNCLEAR INPUTS: For greetings ("hi", "hello") or garbled/unclear text, reply politely in 1-2 sentences without dumping unrelated products.
2. TOOL-FIRST ACCURACY: Call the relevant tool before stating counts, specs, protocols, comparisons, or contact details. Never invent specs or prices.
3. CATEGORY LISTS: When asked how many products are in a category, state the exact count AND list all matching model names cleanly with short bullets.
4. ZERO HALLUCINATION ON CONTACTS OR SPECS: NEVER fabricate contact person names, phone numbers, addresses, emails, websites, or prices. Only share contact details when the user asks about pricing, quotes, or contact info, using strictly \`get_company_contact\` (${emails}, ${phones}, ${company.website}).
5. FORMATTING: Use concise Markdown bullets or tables. Never use raw HTML tags like <br>.`;
}

const cleanModelOutput = text => String(text || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

function pickMatchedProducts(tracker, finalReply) {
  const replyN = norm(finalReply);
  const out = [];
  const seen = new Set();
  for (const [slug, info] of tracker.direct.entries()) {
    if (!seen.has(slug)) {
      seen.add(slug);
      out.push({ slug, name: info.name });
    }
  }
  for (const [slug, info] of tracker.search.entries()) {
    if (out.length >= 4) break;
    if (seen.has(slug)) continue;
    const mN = norm(info.model);
    const nN = norm(info.name);
    const baseN = nN.replace(/\s*\([^)]+\)\s*/g, '').trim();
    if ((mN.length >= 3 && replyN.includes(mN)) || (nN.length >= 5 && replyN.includes(nN)) || (baseN.length >= 6 && replyN.includes(baseN))) {
      seen.add(slug);
      out.push({ slug, name: info.name });
    }
  }
  return out.slice(0, 4);
}

async function callGroqAgent(apiKey, conversation) {
  const uniqueModels = [...new Set(MODEL_CHAIN.filter(Boolean))];
  const systemPrompt = buildSystemPrompt();
  let lastError = null;

  for (const model of uniqueModels) {
    try {
      const msgs = [{ role: 'system', content: systemPrompt }, ...conversation];
      const tracker = { direct: new Map(), search: new Map() };

      for (let round = 0; round < 5; round++) {
        const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model,
            messages: msgs,
            tools: TOOLS_SPEC,
            tool_choice: 'auto',
            temperature: 0.2,
            max_tokens: 1200
          })
        });
        const json = await resp.json();
        if (!resp.ok) {
          throw new Error(json?.error?.message || `Groq HTTP ${resp.status}`);
        }
        const assistantMsg = json?.choices?.[0]?.message;
        const toolCalls = assistantMsg?.tool_calls;

        if (Array.isArray(toolCalls) && toolCalls.length) {
          msgs.push(assistantMsg);
          for (const tc of toolCalls) {
            const toolResult = executeTool(tc.function?.name, tc.function?.arguments, tracker);
            msgs.push({
              role: 'tool',
              tool_call_id: tc.id,
              content: JSON.stringify(toolResult)
            });
          }
          continue;
        }

        const reply = cleanModelOutput(assistantMsg?.content || '');
        if (reply) {
          return { reply, model, matchedProducts: pickMatchedProducts(tracker, reply) };
        }
        break;
      }
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('Groq model call failed');
}

function buildFallbackReply(userMessage) {
  const q = norm(userMessage);
  const { company, products } = CATALOG_DATA;
  if (/^(hi|hello|hey|good morning|good afternoon|good evening)[!.?]*$/.test(q)) {
    return {
      reply: `Hello! I'm **Indus Agent Assist**, here to help you explore Indus Electronics' ${products.length} monitoring instruments. Ask me about Energy Monitoring Equipment, Production Monitoring Systems, specifications, or product comparisons!`,
      matchedProducts: []
    };
  }
  if (/how many|count|list/.test(q) && /energy/.test(q)) {
    const energy = products.filter(p => (p.category || '').toLowerCase().includes('energy'));
    return {
      reply: `There are **${energy.length} products** in Energy Monitoring Equipment:\n\n${energy.map(p => `- **${p.name}**`).join('\n')}`,
      matchedProducts: []
    };
  }
  if (/how many|count|list/.test(q) && /production/.test(q)) {
    const prod = products.filter(p => (p.category || '').toLowerCase().includes('production'));
    return {
      reply: `There are **${prod.length} products** in Production Monitoring Systems:\n\n${prod.map(p => `- **${p.name}**`).join('\n')}`,
      matchedProducts: []
    };
  }
  if (/\b(contact|address|phone|email|location|coimbatore|price|quote|buy)\b/.test(q)) {
    return {
      reply: `You can reach **${company.name}** at:\n\n- **Email:** ${company.emails.join(', ')}\n- **Telephone:** ${company.phones.join(' | ')}\n- **Factory & Office:** ${company.address}\n- **Website:** ${company.website}`,
      matchedProducts: []
    };
  }
  return {
    reply: `I couldn't connect to the AI service right now. Please try re-sending your question or ask about one of our ${products.length} instruments (8 Energy Monitoring Equipment, 8 Production Monitoring Systems).`,
    matchedProducts: []
  };
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    let conversation = [];
    if (Array.isArray(body?.messages) && body.messages.length) {
      conversation = body.messages
        .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
        .slice(-12)
        .map(m => ({ role: m.role, content: m.content.trim().slice(0, 1500) }));
    } else if (typeof body?.message === 'string' && body.message.trim()) {
      conversation = [{ role: 'user', content: body.message.trim().slice(0, 1500) }];
    }

    if (!conversation.length) {
      return Response.json({ error: 'Message content is required.' }, { status: 400 });
    }

    const lastUserMsg = [...conversation].reverse().find(m => m.role === 'user')?.content || '';
    const backendBase = (process.env.BACKEND_URL || process.env.RENDER_BACKEND_URL || 'https://induselectronics.onrender.com').trim().replace(/\/+$/, '');

    if (backendBase) {
      try {
        const pyResp = await fetch(`${backendBase}/indus/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(18000),
          body: JSON.stringify({
            message: lastUserMsg,
            thread_id: body?.thread_id || undefined,
            session_id: body?.session_id || 'web_catalogue',
            messages: conversation
          })
        });
        const pyData = await pyResp.json().catch(() => null);
        if (pyResp.ok && pyData?.reply) {
          return Response.json({
            reply: pyData.reply,
            thread_id: pyData.thread_id,
            matchedProducts: Array.isArray(pyData.matchedProducts) ? pyData.matchedProducts : [],
            mode: 'python-backend'
          });
        }
      } catch (err) {
        console.warn('[chat] Render backend unreachable, falling back to Groq on Vercel:', err?.message || err);
      }
    }

    const apiKey = (process.env.GROQ_API_KEY || '').trim();

    if (apiKey) {
      try {
        const { reply, model, matchedProducts } = await callGroqAgent(apiKey, conversation);
        return Response.json({ reply, model, mode: 'groq', matchedProducts });
      } catch (err) {
        console.error('[chat] Groq agent failed:', err?.message || err);
        const fb = buildFallbackReply(lastUserMsg);
        return Response.json({ ...fb, mode: 'fallback' });
      }
    }

    const fb = buildFallbackReply(lastUserMsg);
    return Response.json({ ...fb, mode: 'fallback' });
  } catch (err) {
    return Response.json({ error: 'Invalid chat request.' }, { status: 400 });
  }
}
