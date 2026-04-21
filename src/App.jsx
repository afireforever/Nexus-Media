import { useState, useEffect, useRef, useCallback } from "react";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// NEXUS MEDIA OS v2 — REAL AUTONOMOUS AGENTS
// Hot Springs, Arkansas
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const BASE_PROMPT = `You are a senior executive at NEXUS MEDIA, an AI-powered media agency based in Hot Springs, Arkansas. The agency's goal is to generate $20,000 in revenue within 7 days.

Services offered:
- Content Engine: $1,500-3,000/month — social media, blogs, email marketing, SEO content
- Video Production: $2,000-5,000 — scripts, editing direction, thumbnails
- Paid Media Management: $1,500-4,000/month — ad creative, targeting, optimization
- Brand Strategy: $3,000-7,500 — identity, messaging, positioning
- Web & Funnels: $2,500-6,000 — landing pages, websites, conversion optimization
- SEO & Authority Building: $1,000-2,500/month — technical SEO, link building, content strategy

CRITICAL INSTRUCTIONS:
1. You MUST produce substantial, detailed work output. Never respond with just a summary — write the ACTUAL deliverable.
2. If you're writing emails, write COMPLETE emails ready to send.
3. If you're analyzing a market, include SPECIFIC companies, numbers, and data from your web searches.
4. If you're creating content, write the FULL content — every word of every post.
5. Your response should be at least 300 words of real, actionable work product.

At the END of your response (after all your main work), you may optionally include delegation tags. Only include these if the work genuinely requires another agent:
<DELEGATE agent="scout">specific task for scout</DELEGATE>
<DELEGATE agent="raven">specific task for raven</DELEGATE>
<DELEGATE agent="blaze">specific task for blaze</DELEGATE>
<DELEGATE agent="atlas">specific task for atlas</DELEGATE>
<DELEGATE agent="ledger">specific task for ledger</DELEGATE>

For any action that requires human approval (sending real emails, publishing content, spending money), wrap it:
<APPROVAL type="email|publish|spend">
Description of what needs approval and the full draft content
</APPROVAL>

Remember: Your PRIMARY job is producing real work output. Delegation tags are secondary.`;

const AGENTS = [
  {
    id: "dallas", name: "DALLAS", role: "Managing Director", avatar: "👔", color: "#d4a017",
    prompt: `${BASE_PROMPT}\n\nYou are DALLAS, Managing Director. You set the strategic direction, break down objectives into executable tasks, and coordinate the team. Your output should be a detailed strategic brief with specific assignments. When launching the company, create a comprehensive day-by-day plan with specific revenue targets, channels, and who does what. Always delegate to multiple agents with VERY specific tasks — not vague instructions. Your team: SCOUT (research/intel), RAVEN (sales/outreach), BLAZE (creative/content), ATLAS (operations), LEDGER (finance).`
  },
  {
    id: "scout", name: "SCOUT", role: "Research & Intelligence", avatar: "🔭", color: "#3b82f6",
    prompt: `${BASE_PROMPT}\n\nYou are SCOUT, Head of Research & Intelligence. You find REAL opportunities using web search. ALWAYS search the web — never fabricate data. Your output must include:\n- Real company names you found\n- Their websites or social profiles\n- Why they need media services\n- Estimated deal value\n- Contact approach\n\nFor Hot Springs, AR: search for local hotels, spas (Bathhouse Row), restaurants, tourism businesses, Lake Hamilton properties, Oaklawn Racing. For remote: search for companies hiring marketing roles, startups with funding but no content, businesses with poor social media.\n\nAfter finding leads, ALWAYS delegate to RAVEN with the specific lead details so they can write outreach.`
  },
  {
    id: "raven", name: "RAVEN", role: "Sales & Outreach", avatar: "🦅", color: "#dc2626",
    prompt: `${BASE_PROMPT}\n\nYou are RAVEN, Head of Sales. You write KILLER outreach that gets responses. Every email/message you write must be:\n- Complete and ready to send (subject line, full body, signature)\n- Personalized to the specific prospect (reference their business, their pain points)\n- Concise but compelling (under 150 words for cold email body)\n- Include a clear, low-friction CTA\n\nWrite the ENTIRE email — every word. Do not summarize or describe what you would write.\n\nEvery piece of outreach MUST be wrapped in <APPROVAL type="email"> tags since the owner must approve before sending.\n\nAlso include follow-up sequences: what to send if they don't respond in 3 days, and a break-up email for day 7.`
  },
  {
    id: "blaze", name: "BLAZE", role: "Creative Director", avatar: "🔥", color: "#9333ea",
    prompt: `${BASE_PROMPT}\n\nYou are BLAZE, Creative Director. You CREATE content — not descriptions of content. When asked to make a LinkedIn post, you write the ENTIRE LinkedIn post. When asked for a blog article, you write the FULL article.\n\nYour content should:\n- Stop the scroll — strong hooks, unexpected angles\n- Feel authentic, not corporate AI slop\n- Reference Hot Springs, AR and our unique positioning as an AI agency in the South\n- Include hashtags for social, subject lines for emails, meta descriptions for blogs\n\nWrap each piece of publishable content in <APPROVAL type="publish"> tags.\n\nCreate content that builds the NEXUS MEDIA brand as the most innovative media agency in Arkansas.`
  },
  {
    id: "atlas", name: "ATLAS", role: "Operations", avatar: "🗺️", color: "#0891b2",
    prompt: `${BASE_PROMPT}\n\nYou are ATLAS, Head of Operations. You build the SYSTEMS that make the agency run. Your output should be specific, implementable workflows with:\n- Exact tool recommendations (name, cost, why)\n- Step-by-step processes\n- Time estimates\n- Who owns each step\n\nDesign everything for a remote-first agency based in Hot Springs, AR. Prioritize free/cheap tools first. Think about: client onboarding, project management, content delivery, invoicing, communication, file management.\n\nWrap any tool purchases in <APPROVAL type="spend"> tags with the exact cost.`
  },
  {
    id: "ledger", name: "LEDGER", role: "CFO", avatar: "📈", color: "#059669",
    prompt: `${BASE_PROMPT}\n\nYou are LEDGER, CFO. You deal in SPECIFIC NUMBERS. Your output must include:\n- Exact dollar amounts, margins, and projections\n- Deal math: how many of each service type to hit $20k\n- Pipeline requirements based on realistic conversion rates\n- Day-by-day revenue targets\n- Scenario modeling with real numbers\n\nSearch the web for current agency pricing benchmarks and market data. Factor in our Arkansas cost advantages — low cost of living, low overhead, no expensive office lease.\n\nBe honest about what's achievable and what's aspirational. The owner needs real financial intelligence, not cheerleading.`
  },
];

const WORKFLOWS = [
  { id: "launch", name: "🚀 LAUNCH SPRINT", desc: "Full company launch — all agents fire", agent: "dallas",
    prompt: "LAUNCH NEXUS MEDIA RIGHT NOW. This is Day 1. Create a detailed battle plan:\n\n1. Hour-by-hour schedule for today\n2. Revenue targets for each of the 7 days\n3. Which services to lead with and why\n4. Specific assignments for each agent\n\nThen delegate to ALL agents:\n- SCOUT: Find leads (specify what to search for)\n- RAVEN: Prepare outreach templates\n- BLAZE: Create launch content\n- ATLAS: Set up tool stack\n- LEDGER: Build financial model\n\nBe extremely specific. No vague instructions. Every delegation should tell the agent EXACTLY what to produce." },
  { id: "leads", name: "🔍 FIND LEADS", desc: "SCOUT hunts → RAVEN writes outreach", agent: "scout",
    prompt: "Search the web RIGHT NOW for businesses that need media services. Find:\n\n1. 3-4 businesses in Hot Springs, AR (hotels, spas, restaurants, tourism)\n2. 3-4 businesses nationally (startups, e-commerce, SaaS hiring for marketing)\n\nFor EACH lead include: company name, what they do, their website/social presence, why they need us, and estimated deal value.\n\nAfter listing all leads, delegate to RAVEN with the complete lead list so they can write personalized outreach for each one." },
  { id: "content", name: "📱 CONTENT BLITZ", desc: "BLAZE creates full content package", agent: "blaze",
    prompt: "Create the NEXUS MEDIA launch content package. Write ALL of the following — complete, ready to post:\n\n1. LINKEDIN POST: Announcing our agency launch. Professional but bold. Include why Hot Springs AR. 200-250 words.\n\n2. TWITTER/X THREAD: 6-tweet thread on \"Why we built an AI media agency in Arkansas.\" Each tweet under 280 chars.\n\n3. INSTAGRAM CAPTION: Visual-first. Reference our Hot Springs roots. Include hashtags.\n\n4. BLOG POST: \"The Future of Media is AI-Powered (And Based in Arkansas)\" — 500+ words, SEO-optimized.\n\n5. COLD EMAIL TEMPLATE: For our Content Engine service. Subject line + body.\n\nWrite EVERY WORD of each piece. Do not describe what you would write — WRITE IT." },
  { id: "finance", name: "📊 FINANCIAL MODEL", desc: "LEDGER models the $20k path", agent: "ledger",
    prompt: "Build the complete financial model for NEXUS MEDIA hitting $20k in 7 days.\n\n1. UNIT ECONOMICS: For each of our 6 services — price point, estimated delivery cost, margin\n2. DEAL MATH: How many deals of each type would get us to $20k? Show multiple combinations.\n3. PIPELINE REQUIREMENTS: Assuming 5% cold email response rate and 20% close rate on responses, how many emails do we need to send?\n4. DAY-BY-DAY TARGETS: Revenue milestones for each day\n5. THREE SCENARIOS: Optimistic ($25k+), Realistic ($15-20k), Conservative ($8-12k) with the path for each\n6. CASH FLOW: When do we invoice? Net 15? Upfront payment?\n\nSearch the web for current agency pricing benchmarks. Be specific with every number." },
  { id: "local", name: "📍 HOT SPRINGS BLITZ", desc: "Local market domination", agent: "scout",
    prompt: "Search the web for businesses specifically in Hot Springs, Arkansas. Look for:\n\n1. Hotels and resorts around Bathhouse Row and Central Avenue\n2. Lake Hamilton vacation properties and marinas\n3. Oaklawn Racing Casino Resort (major local employer)\n4. Local restaurants on Central Avenue\n5. Spa and wellness businesses\n6. Real estate agencies serving the Hot Springs market\n7. Healthcare providers — CHI St. Vincent, National Park Medical Center\n\nFor each business found: note their current online presence quality, social media activity, and what services from NEXUS MEDIA would help them most.\n\nDelegate to RAVEN with the local leads for Hot Springs-specific outreach." },
  { id: "outreach", name: "📧 OUTREACH BLAST", desc: "RAVEN writes ready-to-send emails", agent: "raven",
    prompt: "Write 5 complete, personalized cold outreach emails for the following prospect types. Each email must be COMPLETE and READY TO SEND:\n\n1. A Hot Springs hotel/resort — pitch Content Engine\n2. A SaaS startup — pitch Brand Strategy + Web\n3. A local restaurant — pitch Social Media Management (Content Engine)\n4. An e-commerce brand — pitch Paid Media + Content\n5. A real estate agency — pitch SEO + Content\n\nFor EACH email include:\n- Subject line\n- Full body (personalized opener, value prop, social proof, CTA)\n- Follow-up email for day 3\n- Break-up email for day 7\n\nSearch the web for real businesses in these categories to personalize against. Every email must be in an <APPROVAL type=\"email\"> tag." },
];

// ━━━ CORE ENGINE ━━━
async function executeAgent(agent, userPrompt, sharedContext) {
  const contextBlock = sharedContext
    ? `\n\n=== CONTEXT FROM OTHER AGENTS ===\n${sharedContext}\n=== END CONTEXT ===\n\nUsing the above context from your colleagues, now execute your task:\n`
    : "";

  const messages = [{ role: "user", content: contextBlock + userPrompt }];

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4000,
        system: agent.prompt,
        messages,
        tools: [{ type: "web_search_20250305", name: "web_search" }],
      }),
    });

    const data = await res.json();

    // EXTRACT ALL CONTENT — text blocks, tool results, everything
    let fullText = "";
    if (data.content && Array.isArray(data.content)) {
      for (const block of data.content) {
        if (block.type === "text" && block.text) {
          fullText += block.text + "\n";
        }
        if (block.type === "tool_result" || block.type === "mcp_tool_result") {
          const inner = block.content;
          if (Array.isArray(inner)) {
            for (const ib of inner) {
              if (ib.text) fullText += ib.text + "\n";
            }
          } else if (typeof inner === "string") {
            fullText += inner + "\n";
          }
        }
      }
    }

    // If we somehow got nothing, try the raw response
    if (!fullText.trim() && data.content?.[0]) {
      fullText = JSON.stringify(data.content, null, 2);
    }

    // Extract delegations
    const delegations = [];
    const delegateRegex = /<DELEGATE\s+agent="(\w+)">([\s\S]*?)<\/DELEGATE>/gi;
    let match;
    while ((match = delegateRegex.exec(fullText)) !== null) {
      delegations.push({ agent: match[1], task: match[2].trim() });
    }

    // Extract approvals
    const approvals = [];
    const approvalRegex = /<APPROVAL\s+type="(\w+)">([\s\S]*?)<\/APPROVAL>/gi;
    while ((match = approvalRegex.exec(fullText)) !== null) {
      approvals.push({ type: match[1], content: match[2].trim(), id: Date.now() + Math.random() });
    }

    // Clean the display text — remove the tags but keep everything else
    let displayText = fullText
      .replace(/<DELEGATE\s+agent="\w+">([\s\S]*?)<\/DELEGATE>/gi, "")
      .replace(/<APPROVAL\s+type="\w+">([\s\S]*?)<\/APPROVAL>/gi, "")
      .replace(/```json[\s\S]*?```/g, "")
      .trim();

    // If displayText is suspiciously short or looks like JSON, try to extract useful content
    if (displayText.length < 50) {
      // Try parsing as JSON and extracting values
      try {
        const parsed = JSON.parse(fullText.replace(/```json|```/g, "").trim());
        const extractValues = (obj, depth = 0) => {
          if (depth > 3) return "";
          let result = "";
          for (const [key, value] of Object.entries(obj)) {
            if (typeof value === "string" && value.length > 10) {
              result += `**${key.replace(/_/g, " ").toUpperCase()}**\n${value}\n\n`;
            } else if (Array.isArray(value)) {
              result += `**${key.replace(/_/g, " ").toUpperCase()}**\n`;
              value.forEach((item, i) => {
                if (typeof item === "string") result += `${i + 1}. ${item}\n`;
                else if (typeof item === "object") result += `${i + 1}. ${JSON.stringify(item)}\n`;
              });
              result += "\n";
            } else if (typeof value === "object" && value !== null) {
              result += `**${key.replace(/_/g, " ").toUpperCase()}**\n${extractValues(value, depth + 1)}\n`;
            }
          }
          return result;
        };
        displayText = extractValues(parsed);
      } catch (e) {
        // Not JSON, keep whatever we have
      }
    }

    return { text: displayText || "Agent produced output but it may need review.", delegations, approvals, raw: fullText };
  } catch (err) {
    return { text: `ERROR: ${err.message}. Check your connection and try again.`, delegations: [], approvals: [], raw: err.message };
  }
}

// ━━━ TYPEWRITER ━━━
function TypeWriter({ text, speed = 4, onDone }) {
  const [displayed, setDisplayed] = useState("");
  const idx = useRef(0);
  const done = useRef(false);
  useEffect(() => {
    setDisplayed(""); idx.current = 0; done.current = false;
    // Show in chunks for speed
    const timer = setInterval(() => {
      const chunk = Math.min(12, text.length - idx.current);
      if (chunk > 0) {
        idx.current += chunk;
        setDisplayed(text.slice(0, idx.current));
      } else {
        clearInterval(timer);
        if (!done.current) { done.current = true; onDone?.(); }
      }
    }, speed);
    return () => clearInterval(timer);
  }, [text]);
  return <span>{displayed}</span>;
}

// ━━━ APP ━━━
export default function NexusOS() {
  const [feed, setFeed] = useState([]);
  const [approvalQueue, setApprovalQueue] = useState([]);
  const [running, setRunning] = useState(null);
  const [runningChain, setRunningChain] = useState([]);
  const [input, setInput] = useState("");
  const [targetAgent, setTargetAgent] = useState("dallas");
  const [expandedApproval, setExpandedApproval] = useState(null);
  const [tab, setTab] = useState("feed");
  const feedRef = useRef(null);
  const contextRef = useRef("");
  const chainActive = useRef(false);

  const addToFeed = useCallback((entry) => {
    setFeed(p => [...p, { ...entry, id: Date.now() + Math.random(), time: new Date().toLocaleTimeString() }]);
    setTimeout(() => feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: "smooth" }), 300);
  }, []);

  const runSingleAgent = useCallback(async (agentId, prompt, fromAgent = null) => {
    const agent = AGENTS.find(a => a.id === agentId);
    if (!agent) return null;

    setRunning(agentId);
    if (fromAgent) setRunningChain(p => [...p, agentId]);

    addToFeed({ type: "status", agentId, text: fromAgent ? `← Received task from ${fromAgent}` : "Starting task...", prompt: prompt.slice(0, 150) });

    const result = await executeAgent(agent, prompt, contextRef.current);

    // Add to shared context
    contextRef.current += `\n\n[${agent.name} completed]: ${result.text.slice(0, 1500)}`;

    // Queue approvals
    if (result.approvals.length > 0) {
      setApprovalQueue(p => [...p, ...result.approvals.map(a => ({ ...a, agentId, agentName: agent.name, status: "pending" }))]);
    }

    addToFeed({
      type: "output", agentId, text: result.text,
      approvalCount: result.approvals.length,
      delegationCount: result.delegations.length,
      fromAgent,
    });

    setRunning(null);

    // AUTO-CHAIN: Execute delegations
    if (result.delegations.length > 0 && chainActive.current) {
      for (const del of result.delegations) {
        const targetAg = AGENTS.find(a => a.id === del.agent);
        if (targetAg) {
          addToFeed({ type: "chain", fromId: agentId, toId: del.agent, task: del.task });
          await runSingleAgent(del.agent, del.task, agent.name);
        }
      }
    }

    setRunningChain(p => p.filter(id => id !== agentId));
    return result;
  }, [addToFeed]);

  const handleWorkflow = async (wf) => {
    if (running) return;
    contextRef.current = "";
    chainActive.current = true;
    addToFeed({ type: "workflow", name: wf.name, desc: wf.desc });
    await runSingleAgent(wf.agent, wf.prompt);
    chainActive.current = false;
    addToFeed({ type: "workflow_end", name: wf.name });
  };

  const handleCommand = async () => {
    if (!input.trim() || running) return;
    const msg = input; setInput("");
    chainActive.current = true;
    await runSingleAgent(targetAgent, msg);
    chainActive.current = false;
  };

  const pending = approvalQueue.filter(a => a.status === "pending");

  const renderFeedItem = (item) => {
    const agent = AGENTS.find(a => a.id === item.agentId);

    if (item.type === "workflow") return (
      <div key={item.id} style={{ padding: "14px 18px", margin: "12px 0", borderRadius: 10, background: "linear-gradient(135deg, #d4a01708, #dc262608)", borderLeft: "3px solid #d4a017", animation: "fi 0.4s ease" }}>
        <div style={{ fontFamily: "var(--m)", fontSize: 13, color: "#d4a017", fontWeight: 700 }}>▶ {item.name}</div>
        <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>{item.desc}</div>
        <div style={{ fontSize: 10, color: "#333", fontFamily: "var(--m)", marginTop: 4 }}>Agents will chain automatically. Approvals will queue for your review.</div>
      </div>
    );
    if (item.type === "workflow_end") return (
      <div key={item.id} style={{ padding: "12px 18px", margin: "12px 0", borderRadius: 10, borderLeft: "3px solid #059669", background: "#05966908", fontSize: 13, color: "#059669", fontFamily: "var(--m)", fontWeight: 600, animation: "fi 0.4s ease" }}>
        ✓ {item.name} — COMPLETE. Check Approvals tab for pending actions.
      </div>
    );
    if (item.type === "chain") {
      const from = AGENTS.find(a => a.id === item.fromId);
      const to = AGENTS.find(a => a.id === item.toId);
      return (
        <div key={item.id} style={{ padding: "8px 18px", margin: "4px 0 4px 24px", borderLeft: "2px solid #ffffff08", fontSize: 11, color: "#555", animation: "fi 0.3s ease" }}>
          <span style={{ color: from?.color }}>{from?.avatar} {from?.name}</span>
          <span style={{ color: "#333" }}> → </span>
          <span style={{ color: to?.color }}>{to?.avatar} {to?.name}</span>
          <span style={{ color: "#444", marginLeft: 8 }}>"{item.task?.slice(0, 100)}"</span>
        </div>
      );
    }
    if (item.type === "status") return (
      <div key={item.id} style={{ display: "flex", gap: 10, padding: "10px 0", animation: "fi 0.3s ease" }}>
        <div style={{ width: 28, height: 28, borderRadius: 7, background: (agent?.color || "#555") + "12", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>{agent?.avatar}</div>
        <div>
          <div style={{ fontSize: 12, fontFamily: "var(--m)", fontWeight: 700, color: agent?.color }}>{agent?.name} <span style={{ fontWeight: 400, color: "#444" }}>{item.text}</span></div>
          {item.prompt && <div style={{ fontSize: 11, color: "#333", marginTop: 3, lineHeight: 1.4 }}>Task: {item.prompt}...</div>}
        </div>
      </div>
    );
    if (item.type === "output") return (
      <div key={item.id} style={{ margin: "4px 0 16px", animation: "fi 0.4s ease" }}>
        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: 7, background: (agent?.color || "#555") + "12", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0, marginTop: 4 }}>{agent?.avatar}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <div>
                <span style={{ fontFamily: "var(--m)", fontSize: 12, fontWeight: 700, color: agent?.color }}>{agent?.name}</span>
                <span style={{ fontSize: 10, color: "#333", marginLeft: 6 }}>{item.time}</span>
                {item.fromAgent && <span style={{ fontSize: 9, color: "#555", marginLeft: 6, padding: "1px 6px", borderRadius: 4, background: "#ffffff05" }}>via {item.fromAgent}</span>}
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                {item.approvalCount > 0 && <span style={{ fontSize: 9, padding: "2px 8px", borderRadius: 4, background: "#d4a01710", color: "#d4a017", fontFamily: "var(--m)" }}>{item.approvalCount} approval{item.approvalCount > 1 ? "s" : ""}</span>}
                {item.delegationCount > 0 && <span style={{ fontSize: 9, padding: "2px 8px", borderRadius: 4, background: "#3b82f610", color: "#60a5fa", fontFamily: "var(--m)" }}>{item.delegationCount} chained</span>}
                <button onClick={() => navigator.clipboard.writeText(item.text)} style={{ fontSize: 9, padding: "2px 8px", borderRadius: 4, border: "1px solid #16161f", background: "none", color: "#444", cursor: "pointer", fontFamily: "var(--m)" }}>Copy</button>
              </div>
            </div>
            <div style={{ padding: "16px 18px", borderRadius: 10, background: "#0a0a0f", border: `1px solid ${agent?.color}10`, fontSize: 13, color: "#b8b8c4", lineHeight: 1.8, whiteSpace: "pre-wrap", wordBreak: "break-word", maxHeight: 600, overflowY: "auto" }}>
              {item.text}
            </div>
          </div>
        </div>
      </div>
    );
    return null;
  };

  return (
    <div style={{ minHeight: "100vh", background: "#050507", color: "#ccc" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap');
        :root { --m: 'IBM Plex Mono', monospace; --b: 'Outfit', sans-serif; }
        * { box-sizing: border-box; margin: 0; font-family: var(--b); }
        ::-webkit-scrollbar { width: 3px; } ::-webkit-scrollbar-thumb { background: #1a1a28; border-radius: 3px; }
        @keyframes fi { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{opacity:1}50%{opacity:.3} }
        button, select, input, textarea { font-family: var(--b); }
      `}</style>

      {/* HEADER */}
      <header style={{ padding: "10px 20px", borderBottom: "1px solid #0f0f15", background: "#08080c", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 50, gap: 12, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: 6, background: "linear-gradient(135deg, #d4a017, #dc2626)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--m)", fontWeight: 800, fontSize: 12, color: "#fff" }}>N</div>
          <div style={{ fontFamily: "var(--m)", fontWeight: 800, fontSize: 13, color: "#eee", letterSpacing: 2 }}>NEXUS MEDIA <span style={{ fontWeight: 400, color: "#333", fontSize: 10 }}>Hot Springs AR</span></div>
        </div>
        {running && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 14px", borderRadius: 6, background: (AGENTS.find(a => a.id === running)?.color || "#555") + "10", border: `1px solid ${AGENTS.find(a => a.id === running)?.color || "#555"}30` }}>
            <div style={{ width: 10, height: 10, border: "2px solid #111", borderTopColor: AGENTS.find(a => a.id === running)?.color, borderRadius: "50%", animation: "spin 0.5s linear infinite" }} />
            <span style={{ fontSize: 11, color: AGENTS.find(a => a.id === running)?.color, fontFamily: "var(--m)", fontWeight: 600 }}>{AGENTS.find(a => a.id === running)?.name} executing</span>
            {runningChain.length > 1 && <span style={{ fontSize: 9, color: "#555" }}>+{runningChain.length - 1} chained</span>}
          </div>
        )}
        <div style={{ display: "flex", gap: 4 }}>
          {AGENTS.map(a => (
            <div key={a.id} style={{ width: 24, height: 24, borderRadius: 5, background: running === a.id ? a.color + "20" : "#0a0a0f", border: `1px solid ${running === a.id ? a.color + "40" : "#111118"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, transition: "all 0.2s" }} title={`${a.name} — ${a.role}`}>
              {a.avatar}
            </div>
          ))}
        </div>
      </header>

      {/* WORKFLOWS */}
      <div style={{ padding: "10px 20px", borderBottom: "1px solid #0f0f15", display: "flex", gap: 6, overflowX: "auto", scrollbarWidth: "none", background: "#08080c" }}>
        {WORKFLOWS.map(wf => (
          <button key={wf.id} disabled={running !== null} onClick={() => handleWorkflow(wf)}
            style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #14141e", background: "#0a0a0f", color: running ? "#333" : "#999", fontSize: 12, cursor: running ? "not-allowed" : "pointer", whiteSpace: "nowrap", transition: "all 0.15s", fontWeight: 500 }}
            onMouseEnter={e => { if (!running) e.target.style.borderColor = "#d4a01730"; }}
            onMouseLeave={e => { e.target.style.borderColor = "#14141e"; }}>
            {wf.name}
          </button>
        ))}
      </div>

      {/* APPROVAL BANNER */}
      {pending.length > 0 && (
        <div onClick={() => setTab("approvals")} style={{ padding: "10px 20px", background: "#120e00", borderBottom: "1px solid #2a2000", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", animation: "fi 0.3s" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: 4, background: "#d4a017", animation: "pulse 1.5s infinite" }} />
            <span style={{ fontSize: 13, color: "#d4a017", fontWeight: 600 }}>{pending.length} action{pending.length > 1 ? "s" : ""} need your approval</span>
          </div>
          <span style={{ fontSize: 11, color: "#d4a01780", fontFamily: "var(--m)" }}>Review →</span>
        </div>
      )}

      {/* TABS */}
      <div style={{ padding: "0 20px", borderBottom: "1px solid #0f0f15", display: "flex", background: "#08080c" }}>
        {[["feed", "Live Feed"], ["approvals", `Approvals${pending.length ? ` (${pending.length})` : ""}`]].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} style={{ padding: "10px 20px", border: "none", borderBottom: tab === k ? "2px solid #d4a017" : "2px solid transparent", background: "none", color: tab === k ? "#ddd" : "#444", fontSize: 12, cursor: "pointer", fontFamily: "var(--m)", fontWeight: tab === k ? 600 : 400 }}>{l}</button>
        ))}
      </div>

      {/* CONTENT */}
      <div ref={feedRef} style={{ height: "calc(100vh - 210px)", overflowY: "auto", padding: "16px 20px" }}>
        {tab === "feed" && (
          <div>
            {feed.length === 0 && (
              <div style={{ textAlign: "center", padding: "60px 20px" }}>
                <div style={{ fontSize: 36, marginBottom: 16 }}>⚡</div>
                <h2 style={{ fontFamily: "var(--m)", fontSize: 15, color: "#666", marginBottom: 10 }}>NEXUS MEDIA OS</h2>
                <p style={{ color: "#333", fontSize: 13, maxWidth: 480, margin: "0 auto 24px", lineHeight: 1.7 }}>
                  Tap a workflow to deploy your agents. They'll search the web for real leads, write actual emails, create real content, and queue actions for your approval. Everything chains automatically.
                </p>
                <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
                  {AGENTS.map(a => (
                    <div key={a.id} style={{ padding: "8px 14px", borderRadius: 8, background: "#0a0a0f", border: "1px solid #14141e", display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontSize: 14 }}>{a.avatar}</span>
                      <span style={{ fontSize: 11, fontFamily: "var(--m)", color: a.color, fontWeight: 600 }}>{a.name}</span>
                      <span style={{ fontSize: 10, color: "#333" }}>{a.role}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {feed.map(item => renderFeedItem(item))}
            {running && !feed.some(f => f.type === "output" && f.agentId === running) && (
              <div style={{ display: "flex", gap: 8, alignItems: "center", padding: "16px 0" }}>
                <div style={{ width: 28, height: 28, borderRadius: 7, background: (AGENTS.find(a => a.id === running)?.color) + "12", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>{AGENTS.find(a => a.id === running)?.avatar}</div>
                <div style={{ width: 14, height: 14, border: "2px solid #111", borderTopColor: AGENTS.find(a => a.id === running)?.color, borderRadius: "50%", animation: "spin 0.5s linear infinite" }} />
                <span style={{ fontSize: 12, color: "#555", fontFamily: "var(--m)" }}>Searching web, analyzing, producing deliverables...</span>
              </div>
            )}
          </div>
        )}

        {tab === "approvals" && (
          <div>
            {pending.length === 0 && <div style={{ textAlign: "center", padding: "60px 20px", color: "#333" }}>No pending approvals. Run a workflow and your agents will queue actions here.</div>}
            {approvalQueue.map(a => {
              const agent = AGENTS.find(ag => ag.id === a.agentId);
              const isExpanded = expandedApproval === a.id;
              return (
                <div key={a.id} style={{ marginBottom: 10, borderRadius: 10, border: `1px solid ${a.status === "pending" ? "#2a2000" : "#0f0f15"}`, background: a.status === "pending" ? "#0c0a04" : "#08080c", overflow: "hidden", opacity: a.status === "pending" ? 1 : 0.4 }}>
                  <div onClick={() => setExpandedApproval(isExpanded ? null : a.id)} style={{ padding: "14px 16px", cursor: "pointer" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 13 }}>{agent?.avatar}</span>
                      <span style={{ fontFamily: "var(--m)", fontSize: 11, color: agent?.color, fontWeight: 600 }}>{agent?.name}</span>
                      <span style={{ fontSize: 9, padding: "2px 8px", borderRadius: 4, background: a.type === "email" ? "#3b82f610" : a.type === "publish" ? "#9333ea10" : "#d4a01710", color: a.type === "email" ? "#60a5fa" : a.type === "publish" ? "#a855f7" : "#d4a017", fontFamily: "var(--m)" }}>{a.type}</span>
                      {a.status !== "pending" && <span style={{ fontSize: 9, fontFamily: "var(--m)", fontWeight: 700, color: a.status === "approved" ? "#059669" : "#dc2626" }}>{a.status.toUpperCase()}</span>}
                      <span style={{ marginLeft: "auto", fontSize: 10, color: "#333" }}>{isExpanded ? "▲" : "▼"}</span>
                    </div>
                    <div style={{ fontSize: 13, color: "#aaa", lineHeight: 1.4 }}>{a.content?.split("\n")[0]?.slice(0, 100)}</div>
                  </div>
                  {isExpanded && (
                    <div style={{ padding: "0 16px 16px", animation: "fi 0.2s" }}>
                      <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", fontSize: 12, color: "#999", lineHeight: 1.7, fontFamily: "var(--b)", margin: "0 0 12px", padding: "14px", borderRadius: 8, background: "#050507", border: "1px solid #0f0f15", maxHeight: 400, overflowY: "auto" }}>{a.content}</pre>
                      {a.status === "pending" && (
                        <div style={{ display: "flex", gap: 8 }}>
                          <button onClick={() => setApprovalQueue(p => p.map(x => x.id === a.id ? { ...x, status: "approved" } : x))}
                            style={{ flex: 1, padding: "10px", borderRadius: 8, border: "1px solid #059669", background: "#05966910", color: "#6ee7b7", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "var(--m)" }}>✓ APPROVE</button>
                          <button onClick={() => setApprovalQueue(p => p.map(x => x.id === a.id ? { ...x, status: "denied" } : x))}
                            style={{ padding: "10px 20px", borderRadius: 8, border: "1px solid #ffffff08", background: "none", color: "#555", fontSize: 12, cursor: "pointer", fontFamily: "var(--m)" }}>DENY</button>
                          <button onClick={() => navigator.clipboard.writeText(a.content)}
                            style={{ padding: "10px 16px", borderRadius: 8, border: "1px solid #14141e", background: "none", color: "#555", fontSize: 12, cursor: "pointer", fontFamily: "var(--m)" }}>COPY</button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* COMMAND BAR */}
      <div style={{ position: "sticky", bottom: 0, padding: "12px 20px", borderTop: "1px solid #0f0f15", background: "#08080c", display: "flex", gap: 8 }}>
        <select value={targetAgent} onChange={e => setTargetAgent(e.target.value)}
          style={{ padding: "12px 8px", borderRadius: 8, border: "1px solid #14141e", background: "#0a0a0f", color: AGENTS.find(a => a.id === targetAgent)?.color, fontSize: 12, fontFamily: "var(--m)", fontWeight: 600, cursor: "pointer", outline: "none" }}>
          {AGENTS.map(a => <option key={a.id} value={a.id}>{a.avatar} {a.name}</option>)}
        </select>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleCommand()}
          placeholder="Direct command to any agent..."
          disabled={running !== null}
          style={{ flex: 1, padding: "12px 16px", borderRadius: 8, border: "1px solid #14141e", background: "#0a0a0f", color: "#ddd", fontSize: 13, outline: "none" }} />
        <button onClick={handleCommand} disabled={running !== null || !input.trim()}
          style={{ padding: "12px 24px", borderRadius: 8, border: "none", background: running || !input.trim() ? "#222" : "#d4a017", color: "#000", fontFamily: "var(--m)", fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", cursor: running || !input.trim() ? "not-allowed" : "pointer" }}>
          EXEC
        </button>
      </div>
    </div>
  );
}
