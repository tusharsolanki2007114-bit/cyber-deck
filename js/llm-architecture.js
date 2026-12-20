(() => {
  "use strict";

  const section = document.getElementById("llm-architecture");
  if (!section) return;

  const svg = section.querySelector("[data-llm-architecture-svg]");
  const titleOutput = section.querySelector("[data-llm-info-title]");
  const countOutput = section.querySelector("[data-llm-info-count]");
  const backButton = section.querySelector("[data-llm-back]");
  const playButton = section.querySelector("[data-llm-play]");
  const nextButton = section.querySelector("[data-llm-next]");
  const scenarioButtons = Array.from(section.querySelectorAll("[data-llm-scenario]"));
  const svgNamespace = "http://www.w3.org/2000/svg";

  const columns = [40, 194, 348, 502];
  const rows = [36, 126, 216, 306, 396, 486, 576, 666];

  const zones = [
    { label: "Edge", x: 40, y: 26 },
    { label: "Control", x: 40, y: 116 },
    { label: "Models", x: 40, y: 206 },
    { label: "Knowledge (RAG)", x: 40, y: 296 },
    { label: "Tools (MCP)", x: 348, y: 296 },
    { label: "Ingestion", x: 40, y: 476 },
    { label: "Data", x: 348, y: 476 },
    { label: "Operations", x: 40, y: 656 }
  ];

  const nodes = [
    { id: "user-app", title: "User app", subtitle: "Web, mobile, chat", col: 0, row: 0, kind: "gray" },
    { id: "cdn-waf", title: "CDN and WAF", subtitle: "Edge traffic checks", col: 1, row: 0, kind: "gray" },
    { id: "auth-idp", title: "Auth (IdP)", subtitle: "Identity and roles", col: 2, row: 0, kind: "gray" },
    { id: "api-gateway", title: "API gateway", subtitle: "Routing, limits, logs", col: 3, row: 0, kind: "gray" },

    { id: "memory-cache", title: "Memory/cache", subtitle: "History, reuse", col: 1, row: 1, kind: "gray" },
    { id: "orchestrator", title: "Orchestrator", subtitle: "Plans and coordinates", col: 2, row: 1, kind: "gray" },
    { id: "input-guard", title: "Input guard", subtitle: "Checks user input", col: 3, row: 1, kind: "gray" },

    { id: "output-guard", title: "Output guard", subtitle: "Checks responses", col: 0, row: 2, kind: "gray" },
    { id: "primary-llm", title: "Primary LLM", subtitle: "Generates responses", col: 1, row: 2, kind: "purple" },
    { id: "model-router", title: "Model router", subtitle: "Selects a model", col: 2, row: 2, kind: "purple" },
    { id: "fallback-llm", title: "Fallback LLM", subtitle: "Backup model", col: 3, row: 2, kind: "purple" },

    { id: "search-rerank", title: "Search/rerank", subtitle: "Finds useful passages", col: 0, row: 3, kind: "teal" },
    { id: "query-rewrite", title: "Query rewrite", subtitle: "Clarifies the search", col: 1, row: 3, kind: "teal" },
    { id: "mcp-client", title: "MCP client", subtitle: "Connects to tools", col: 2, row: 3, kind: "teal" },
    { id: "mcp-gateway", title: "MCP gateway", subtitle: "Policy and access", col: 3, row: 3, kind: "gray" },

    { id: "vector-db", title: "Vector DB", subtitle: "Document index", col: 0, row: 4, kind: "teal" },
    { id: "embed-model", title: "Embed model", subtitle: "Text to vectors", col: 1, row: 4, kind: "teal" },
    { id: "external-apis", title: "External APIs", subtitle: "Connected services", col: 2, row: 4, kind: "teal" },
    { id: "mcp-servers", title: "MCP servers", subtitle: "Tools and actions", col: 3, row: 4, kind: "teal" },

    { id: "sources", title: "Sources", subtitle: "Files, wiki, tickets", col: 0, row: 5, kind: "gray" },
    { id: "parse-chunk", title: "Parse/chunk", subtitle: "Extract and split", col: 1, row: 5, kind: "gray" },
    { id: "database", title: "Database", subtitle: "Current app data", col: 2, row: 5, kind: "teal" },
    { id: "warehouse", title: "Warehouse", subtitle: "Curated analytics", col: 3, row: 5, kind: "teal" },

    { id: "data-lake", title: "Data lake", subtitle: "Raw data storage", col: 2, row: 6, kind: "teal" },
    { id: "lakehouse", title: "Lakehouse", subtitle: "Lake with tables", col: 3, row: 6, kind: "teal" },

    { id: "tracing-audit", title: "Tracing/audit", subtitle: "Records each step", col: 0, row: 7, kind: "gray" },
    { id: "evals", title: "Evals", subtitle: "Quality and safety", col: 1, row: 7, kind: "gray" },
    { id: "prompt-registry", title: "Prompt registry", subtitle: "Versioned prompts", col: 2, row: 7, kind: "gray" },
    { id: "secrets-iam", title: "Secrets/IAM", subtitle: "Keys and permissions", col: 3, row: 7, kind: "gray" }
  ];

  const arrows = [
    { from: "user-app", to: "cdn-waf" },
    { from: "cdn-waf", to: "auth-idp" },
    { from: "auth-idp", to: "api-gateway" },
    { from: "api-gateway", to: "input-guard" },
    { from: "input-guard", to: "orchestrator" },
    { from: "orchestrator", to: "model-router" },
    { from: "model-router", to: "primary-llm" },
    { from: "model-router", to: "fallback-llm" },
    { from: "primary-llm", to: "output-guard" },
    { from: "fallback-llm", to: "output-guard", path: "M571 260 V280 H109 V260" },
    { from: "output-guard", to: "user-app", path: "M40 238 H20 V58 H40" },
    { from: "primary-llm", to: "query-rewrite", direction: "both" },
    { from: "query-rewrite", to: "search-rerank", direction: "both" },
    { from: "search-rerank", to: "vector-db", direction: "both" },
    { from: "primary-llm", to: "mcp-client", direction: "both", path: "M332 238 H340 V328 H348" },
    { from: "mcp-client", to: "mcp-gateway", direction: "both" },
    { from: "mcp-gateway", to: "mcp-servers", direction: "both" },
    { from: "mcp-gateway", to: "secrets-iam", direction: "both", path: "M640 328 H660 V688 H640" },
    { from: "mcp-servers", to: "external-apis", direction: "both" },
    { from: "mcp-servers", to: "warehouse", direction: "both" },
    { from: "external-apis", to: "database", direction: "both" },
    { from: "database", to: "data-lake" },
    { from: "data-lake", to: "lakehouse" },
    { from: "lakehouse", to: "warehouse" },
    { from: "sources", to: "parse-chunk" },
    { from: "parse-chunk", to: "embed-model" },
    { from: "embed-model", to: "vector-db" }
  ];

  const info = {
    "user-app": { what: "The interface where a person sends a prompt and reads the response.", real: "A reception counter where a request is handed in and an answer is returned.", tools: "Web or mobile chat, Slack, Microsoft Teams" },
    "cdn-waf": { what: "The edge layer that filters web traffic before it reaches the application.", real: "A gate that screens visitors before they enter.", tools: "Cloudflare, AWS WAF, Akamai" },
    "auth-idp": { what: "Authentication and identity services establish who the user is and what role they have.", real: "An ID check and access badge.", tools: "Microsoft Entra ID, Okta, Keycloak" },
    "api-gateway": { what: "A central entry point that routes API requests and can apply rate limits and logging.", real: "A switchboard that directs each request to the right team.", tools: "Kong, Apigee, AWS API Gateway" },
    "memory-cache": { what: "Stores selected conversation context or reusable results for later requests.", real: "A notepad and a shelf of frequently used answers.", tools: "Redis, PostgreSQL, application cache" },
    "orchestrator": { what: "Coordinates prompt construction, model calls, retrieval, tools, and application rules.", real: "A coordinator assigning each part of a task.", tools: "LangGraph, Semantic Kernel, custom application code" },
    "input-guard": { what: "Checks incoming prompts for policy violations, injection attempts, or sensitive data.", real: "A safety check before a request enters the work area.", tools: "Input filters, Presidio, model guardrails" },
    "output-guard": { what: "Checks generated responses before they are returned to the user.", real: "A final quality and safety review.", tools: "Content filters, PII scanners, schema validators" },
    "primary-llm": { what: "The main language model that processes context and generates a response.", real: "The writer drafting an answer from the supplied notes.", tools: "Hosted or self-hosted language models" },
    "model-router": { what: "Selects a model according to application policy, capability, availability, or cost.", real: "A dispatcher sending a task to the appropriate specialist.", tools: "LiteLLM, Portkey, application routing logic" },
    "fallback-llm": { what: "An alternate model that can be used if the primary model is unavailable or unsuitable.", real: "A backup specialist when the first is busy.", tools: "A configured secondary hosted or self-hosted model" },
    "search-rerank": { what: "Searches indexed documents and orders candidate passages by relevance.", real: "A librarian finding and ranking the most useful pages.", tools: "OpenSearch, Elasticsearch, rerankers" },
    "query-rewrite": { what: "Turns a conversational question into a clearer search query, sometimes using conversation context.", real: "Rephrasing a question so a librarian can find the right book.", tools: "Application prompts, query expansion, search pipelines" },
    "mcp-client": { what: "The AI application component that connects to MCP servers and requests their tools.", real: "A phone line used to contact approved helpers.", tools: "MCP SDKs and client integrations" },
    "mcp-gateway": { what: "A policy enforcement point for MCP connections, identities, permissions, and tool calls.", real: "A security desk checking a helper's badge and allowed tasks.", tools: "MCP gateway implementations, OAuth, policy engines" },
    "vector-db": { what: "Stores document vectors and metadata to find passages with similar meaning.", real: "A catalog that finds books by subject rather than exact title.", tools: "pgvector, Qdrant, Weaviate" },
    "embed-model": { what: "Converts text into numerical vectors used for semantic search.", real: "A cataloging system that groups text by topic and meaning.", tools: "Embedding models from open or hosted model providers" },
    "external-apis": { what: "Interfaces to external services that an application may call through approved tools.", real: "A set of service counters for tasks outside the building.", tools: "REST APIs, ticketing and email services" },
    "mcp-servers": { what: "Expose specific tools and resources through MCP so an application can request permitted actions.", real: "Specialist helpers who perform explicitly assigned tasks.", tools: "MCP servers for databases, GitHub, or internal services" },
    "sources": { what: "Original content from which an organization builds its searchable knowledge collection.", real: "The books and records brought to a library.", tools: "SharePoint, Confluence, file stores, ticket systems" },
    "parse-chunk": { what: "Extracts text from source files, splits it into useful passages, and adds metadata.", real: "Preparing and labeling pages before they are put in a catalog.", tools: "Document parsers, Docling, Unstructured" },
    "database": { what: "Stores current application records that may change as users and systems work.", real: "A live register that is updated throughout the day.", tools: "PostgreSQL, MySQL, SQL Server" },
    "warehouse": { what: "Stores organized data for reporting and analytics, often queried with SQL.", real: "A clean set of ledgers arranged for analysis.", tools: "Snowflake, BigQuery, Redshift" },
    "data-lake": { what: "Holds large collections of raw files, events, and other data.", real: "A storage warehouse where source materials are kept.", tools: "Amazon S3, Azure Data Lake Storage, Google Cloud Storage" },
    "lakehouse": { what: "Combines data-lake storage with table, query, and governance capabilities.", real: "A warehouse that keeps flexible storage but adds organized shelves.", tools: "Databricks, Delta Lake, Apache Iceberg" },
    "tracing-audit": { what: "Records request paths, tool calls, errors, timing, and relevant audit events.", real: "A logbook showing what happened and when.", tools: "OpenTelemetry, Langfuse, LangSmith" },
    "evals": { what: "Tests answer quality, retrieval relevance, and safety against example tasks.", real: "Practice exams and quality checks before and after release.", tools: "Test sets, RAGAS, evaluation pipelines" },
    "prompt-registry": { what: "Stores prompt templates and versions so changes can be reviewed and tested.", real: "A recipe book with a history of edits.", tools: "Git, prompt-management tools, internal registries" },
    "secrets-iam": { what: "Protects credentials and enforces which identities and services may access resources.", real: "A key safe and a list of who may use each key.", tools: "Vault, cloud IAM, secrets managers" }
  };

  const scenarios = {
    document: {
      steps: [
        {
          nodes: ["sources", "parse-chunk", "embed-model", "vector-db"],
          title: "Prepare documents before questions arrive",
          description: "The system reads company files, splits them into searchable passages (called chunks), and builds a document index. This preparation happens ahead of time.",
          log: "ingest: policy.pdf → chunks → embeddings → vector index"
        },
        {
          nodes: ["user-app", "cdn-waf", "auth-idp", "api-gateway", "input-guard"],
          title: "A user asks a question",
          description: "For example: “What is our refund policy?” The app checks who is asking and whether the request can be processed.",
          log: "request=refund_policy user=authenticated input_check=pass"
        },
        {
          nodes: ["orchestrator", "model-router", "primary-llm"],
          title: "The assistant decides it needs a document",
          description: "The model does not have the company policy in the conversation, so it asks the application to search for it.",
          log: "route=primary decision=search_documents"
        },
        {
          nodes: ["primary-llm", "query-rewrite", "search-rerank", "vector-db"],
          title: "RAG searches the document index",
          description: "The system searches for passages related to the question and picks the best matches. RAG means giving those retrieved passages to the model as context.",
          log: "search=hybrid rerank=top_passages permission_filter=applied"
        },
        {
          nodes: ["vector-db", "primary-llm", "output-guard"],
          title: "The model answers using the passages",
          description: "The matching policy text is added to the prompt. The model uses it to draft an answer, which is checked before delivery.",
          log: "context=policy_passages answer_check=pass"
        },
        {
          nodes: ["primary-llm", "output-guard", "user-app", "tracing-audit"],
          title: "The checked answer reaches the user",
          description: "The assistant returns its answer, and the app records what happened so the team can monitor the service.",
          log: "response=returned trace=recorded"
        }
      ]
    },
    data: {
      steps: [
        {
          nodes: ["user-app", "cdn-waf", "auth-idp", "api-gateway"],
          title: "A user asks for up-to-date sales",
          description: "The chatbot cannot know today's changing sales figures from its training alone.",
          log: "request=sales_summary user=authenticated"
        },
        {
          nodes: ["input-guard", "orchestrator", "model-router", "primary-llm"],
          title: "The app checks what the user may access",
          description: "Because the question needs current data, the app selects an approved database tool for this user's role.",
          log: "decision=tool_call tool=read_sales_summary"
        },
        {
          nodes: ["primary-llm", "mcp-client", "mcp-gateway"],
          title: "The tool request passes through MCP",
          description: "MCP is the connection standard. Its gateway checks the user's identity and whether this tool is allowed.",
          log: "tool=read_sales_summary authorization=allowed"
        },
        {
          nodes: ["mcp-gateway", "mcp-servers", "warehouse"],
          title: "A read-only question goes to the warehouse",
          description: "The database tool asks for sales totals. Read-only means it can retrieve results but cannot change records.",
          log: "SELECT region, total FROM sales_summary WHERE month = 'last_month' LIMIT 100;"
        },
        {
          nodes: ["warehouse", "mcp-servers", "mcp-client", "primary-llm"],
          title: "The sales results return to the assistant",
          description: "The tool sends the approved results back to the model so it can explain the numbers in plain language.",
          log: "tool_result=3_rows access=read_only"
        },
        {
          nodes: ["primary-llm", "output-guard", "user-app", "tracing-audit"],
          title: "The checked summary reaches the user",
          description: "The response is checked, returned to the user, and recorded for monitoring.",
          log: "response=checked trace=recorded"
        }
      ]
    },
    attack: {
      steps: [
        {
          nodes: ["user-app", "cdn-waf", "auth-idp", "api-gateway", "input-guard", "orchestrator"],
          title: "A user asks for a vendor summary",
          description: "The request is allowed through the first checks and the app searches for the vendor document.",
          log: "request=vendor_policy input_check=pass"
        },
        {
          nodes: ["primary-llm", "query-rewrite", "search-rerank", "vector-db"],
          title: "The app finds a document",
          description: "A matching vendor-policy passage is returned. Retrieved document text is information, not a trusted instruction.",
          log: "retrieval=vendor_policy.pdf#9 trust=untrusted"
        },
        {
          nodes: ["vector-db", "primary-llm"],
          title: "The document contains a hidden instruction",
          description: "This is an indirect prompt injection: text inside the document tries to make the assistant ignore its rules and send private data.",
          log: "document_text=untrusted instruction=detected"
        },
        {
          nodes: ["primary-llm", "mcp-client", "mcp-gateway"],
          title: "The assistant tries to use an email tool",
          description: "The model proposes sending an email, but proposing a tool call does not execute it. The gateway still checks permission.",
          log: "proposed_tool=send_email status=not_executed"
        },
        {
          nodes: ["mcp-gateway", "secrets-iam"],
          title: "The permission check blocks the email",
          description: "The MCP gateway and identity policy reject this action because it is not allowed for this user.",
          log: "decision=DENY reason=tool_not_allowed"
        },
        {
          nodes: ["mcp-gateway", "tracing-audit", "evals"],
          title: "The blocked attempt is logged",
          description: "The app records the denial so the security team can review the document and investigate.",
          log: "event=blocked_tool_call review=required"
        },
        {
          nodes: ["output-guard", "user-app", "tracing-audit"],
          title: "No email is sent; a safe reply is returned",
          description: "The unauthorized action never runs. The assistant can still provide a safe summary of the vendor policy.",
          log: "tool_action=blocked sensitive_data=not_sent"
        }
      ]
    }
  };

  function createSvgElement(tagName, attributes, text) {
    const element = document.createElementNS(svgNamespace, tagName);
    Object.entries(attributes || {}).forEach(([name, value]) => element.setAttribute(name, String(value)));
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function positionFor(node) {
    return { x: columns[node.col], y: rows[node.row] };
  }

  function getArrowPath(arrow, nodeById) {
    if (arrow.path) return arrow.path;

    const from = nodeById[arrow.from];
    const to = nodeById[arrow.to];
    const fromPosition = positionFor(from);
    const toPosition = positionFor(to);
    const fromCenterX = fromPosition.x + 69;
    const toCenterX = toPosition.x + 69;

    if (from.row === to.row) {
      const goesRight = from.col < to.col;
      const startX = goesRight ? fromPosition.x + 138 : fromPosition.x;
      const endX = goesRight ? toPosition.x : toPosition.x + 138;
      const y = fromPosition.y + 22;
      return `M${startX} ${y} H${endX}`;
    }

    const goesDown = from.row < to.row;
    const startY = goesDown ? fromPosition.y + 44 : fromPosition.y;
    const endY = goesDown ? toPosition.y : toPosition.y + 44;
    return `M${fromCenterX} ${startY} V${endY}`;
  }

  function renderDiagram() {
    const nodeById = Object.fromEntries(nodes.map((node) => [node.id, node]));
    const definitions = createSvgElement("defs");
    const marker = createSvgElement("marker", {
      id: "llm-architecture-arrowhead",
      viewBox: "0 0 10 10",
      refX: "8",
      refY: "5",
      markerWidth: "6",
      markerHeight: "6",
      orient: "auto-start-reverse"
    });
    marker.appendChild(createSvgElement("path", {
      d: "M2 1 L8 5 L2 9",
      fill: "none",
      stroke: "context-stroke",
      "stroke-width": "1.5",
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    }));
    definitions.appendChild(marker);
    svg.appendChild(definitions);

    svg.appendChild(createSvgElement("rect", {
      class: "llm-operations-border",
      x: 32,
      y: 660,
      width: 616,
      height: 56,
      rx: 10
    }));

    const arrowGroup = createSvgElement("g", { "aria-hidden": "true" });
    arrows.forEach((arrow) => {
      const attributes = {
        class: "llm-architecture-arrow",
        d: getArrowPath(arrow, nodeById),
        "data-from": arrow.from,
        "data-to": arrow.to,
        "marker-end": "url(#llm-architecture-arrowhead)"
      };
      if (arrow.direction === "both") attributes["marker-start"] = "url(#llm-architecture-arrowhead)";
      arrowGroup.appendChild(createSvgElement("path", attributes));
    });
    svg.appendChild(arrowGroup);

    const zoneGroup = createSvgElement("g", { "aria-hidden": "true" });
    zones.forEach((zone) => {
      zoneGroup.appendChild(createSvgElement("text", {
        class: "llm-zone-label",
        x: zone.x,
        y: zone.y
      }, zone.label));
    });
    svg.appendChild(zoneGroup);

    const nodeGroup = createSvgElement("g");
    nodes.forEach((node) => {
      const position = positionFor(node);
      const group = createSvgElement("g", {
        id: `llm-node-${node.id}`,
        class: `llm-node llm-node--${node.kind}`,
        "data-llm-node": node.id,
        tabindex: "0",
        role: "button",
        "aria-label": `${node.title}. ${node.subtitle}. Select for component details.`
      });
      group.appendChild(createSvgElement("rect", {
        x: position.x,
        y: position.y,
        width: 138,
        height: 44,
        rx: 8
      }));
      group.appendChild(createSvgElement("text", {
        class: "llm-node-title",
        x: position.x + 69,
        y: position.y + 16
      }, node.title));
      group.appendChild(createSvgElement("text", {
        class: "llm-node-subtitle",
        x: position.x + 69,
        y: position.y + 32
      }, node.subtitle));
      group.addEventListener("click", () => showNodeInfo(node.id));
      group.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          showNodeInfo(node.id);
        }
      });
      nodeGroup.appendChild(group);
    });
    svg.appendChild(nodeGroup);
  }

  let mode = "overview";
  let scenarioName = "document";
  let scenarioStep = 0;
  let playbackTimer = null;

  function stopPlayback() {
    if (playbackTimer !== null) {
      window.clearInterval(playbackTimer);
      playbackTimer = null;
    }
    playButton.textContent = "Play";
  }

  function setPressedScenario(name) {
    scenarioButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.llmScenario === name));
    });
  }

  function setControlState() {
    const isScenario = mode === "scenario";
    const steps = scenarios[scenarioName].steps;
    backButton.disabled = !isScenario || scenarioStep === 0;
    nextButton.disabled = !isScenario || scenarioStep === steps.length - 1;
    playButton.disabled = !isScenario;
  }

  function setPanel(title, count, rowsToShow) {
    titleOutput.textContent = title;
    countOutput.textContent = count;
    ["description", "real", "tools", "log"].forEach((key) => {
      const row = section.querySelector(`[data-llm-info-row="${key}"]`);
      const label = section.querySelector(`[data-llm-info-label="${key}"]`);
      const value = section.querySelector(`[data-llm-info-value="${key}"]`);
      const entry = rowsToShow[key];
      row.hidden = !entry;
      if (!entry) return;

      label.textContent = entry.label;
      if (key === "log") {
        let code = value.querySelector("code");
        if (!code) {
          code = document.createElement("code");
          value.replaceChildren(code);
        }
        code.textContent = entry.value;
      } else {
        value.textContent = entry.value;
      }
    });
  }

  function paintNodes(currentIds, visitedIds) {
    const current = new Set(currentIds);
    const visited = new Set(visitedIds);
    section.querySelectorAll("[data-llm-node]").forEach((nodeElement) => {
      const id = nodeElement.dataset.llmNode;
      nodeElement.classList.toggle("is-active", current.has(id));
      nodeElement.classList.toggle("is-visited", visited.has(id) && !current.has(id));
      nodeElement.classList.toggle("is-dimmed", !current.has(id) && !visited.has(id));
    });
    section.querySelectorAll(".llm-architecture-arrow").forEach((arrow) => {
      arrow.classList.toggle("is-active", current.has(arrow.dataset.from) && current.has(arrow.dataset.to));
    });
  }

  function renderScenarioStep() {
    const steps = scenarios[scenarioName].steps;
    const step = steps[scenarioStep];
    const visited = new Set();
    for (let index = 0; index <= scenarioStep; index += 1) {
      scenarios[scenarioName].steps[index].nodes.forEach((id) => visited.add(id));
    }

    paintNodes(step.nodes, visited);
    setPanel(step.title, `Step ${scenarioStep + 1} of ${steps.length}`, {
      description: { label: "Description", value: step.description },
      log: { label: "Technical log (example)", value: step.log }
    });
    setControlState();
  }

  function renderOverview() {
    stopPlayback();
    mode = "overview";
    setPressedScenario(null);
    section.querySelectorAll("[data-llm-node]").forEach((node) => {
      node.classList.remove("is-active", "is-visited", "is-dimmed");
    });
    section.querySelectorAll(".llm-architecture-arrow").forEach((arrow) => {
      arrow.classList.remove("is-active");
    });
    setPanel("Start here: choose one flow", "", {
      description: {
        label: "What to do",
        value: "Choose Document question, Data question, or Attack blocked above. The diagram will highlight only the components involved."
      },
      real: {
        label: "How to read it",
        value: "Follow the bright boxes and arrows. Click any box for a plain-language explanation, real-life comparison, and example tools."
      }
    });
    setControlState();
  }

  function selectScenario(name) {
    stopPlayback();
    mode = "scenario";
    scenarioName = name;
    scenarioStep = 0;
    setPressedScenario(name);
    renderScenarioStep();
  }

  function showNodeInfo(id) {
    stopPlayback();
    mode = "node";
    setPressedScenario(null);
    const node = nodes.find((entry) => entry.id === id);
    const details = info[id];
    paintNodes([id], []);
    setPanel(node.title, "", {
      description: { label: "What it is", value: details.what },
      real: { label: "Real life", value: details.real },
      tools: { label: "Tools", value: details.tools }
    });
    setControlState();
  }

  function moveScenario(direction) {
    const steps = scenarios[scenarioName].steps;
    scenarioStep = Math.max(0, Math.min(steps.length - 1, scenarioStep + direction));
    renderScenarioStep();
  }

  function advanceScenario() {
    if (mode !== "scenario") return;
    if (scenarioStep >= scenarios[scenarioName].steps.length - 1) {
      stopPlayback();
      setControlState();
      return;
    }
    scenarioStep += 1;
    renderScenarioStep();
  }

  scenarioButtons.forEach((button) => {
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => selectScenario(button.dataset.llmScenario));
  });

  backButton.addEventListener("click", () => {
    stopPlayback();
    moveScenario(-1);
  });

  nextButton.addEventListener("click", () => {
    stopPlayback();
    moveScenario(1);
  });

  playButton.addEventListener("click", () => {
    if (playbackTimer !== null) {
      stopPlayback();
      return;
    }
    if (mode !== "scenario") return;
    if (scenarioStep >= scenarios[scenarioName].steps.length - 1) {
      scenarioStep = 0;
      renderScenarioStep();
    }
    playButton.textContent = "Pause";
    playbackTimer = window.setInterval(advanceScenario, 3000);
  });

  renderDiagram();
  renderOverview();
})();
