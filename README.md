# Reinvention Studio — Enterprise Process Mining & Agentic AI-Readiness Workbench

An interactive Strategy & Consulting business-study workbench built to demonstrate end-to-end **Process Excellence** and **Reinvention Deployed Engineering (RDE)** capabilities: turning raw enterprise event logs into **AI-ready BPMN architectures, multi-agent RAG specifications, Human-in-the-Loop (HITL) governance gates, token-level FinOps models, and CFO-ready ROI business cases**.

---

## Why This Showcase Maps to Accenture Process Excellence (RDE)

| Core Competency | Implemented Capability in Reinvention Studio |
|---|---|
| **End-to-End Enterprise Process Architecture** | Pre-loaded with 3 realistic enterprise value streams (**Source-to-Pay / SAP S/4HANA**, **Order-to-Cash / Salesforce + SAP**, **P&C Insurance Claims / Guidewire**) + live **CSV Event Log Uploader**. |
| **Process Discovery & Conformance Mining** | Interactive swimlane **Directly-Follows Graph (DFG)** with Performance Heat, Conformance & Rework Loops, and AI Target overlays + Process Variant Explorer. |
| **AI vs. Human-in-the-Loop (HITL) Boundaries** | Interactive **2×2 Strategic Automation Quadrant** (*Deterministic RPA*, *Autonomous Agent*, *HITL Copilot*, *Human Judgment*) with live workshop calibration sliders & regulatory risk scoring. |
| **Agentic Solution Design & Rapid Prototyping** | Multi-Agent Pod Blueprint (prompts, RAG sources, ERP tool contracts, guardrails) + **Live Multi-Agent Simulator** with RAG citations, JSON tool payloads, and an interactive **HITL Approve/Reject Governance Gate**. Works offline in Deterministic Simulation Mode or live via **Google Gemini / OpenAI API keys**. |
| **Value Story & LLM Token FinOps** | Interactive **CFO 3-Year ROI & NPV Modeler** comparing *All-Frontier* vs. *Tiered Hybrid Model Routing* (e.g., Gemini 2.5 Flash + Gemini 2.5 Pro) to quantify token cost savings, payback period, and FTE capacity unlocked. |
| **Engineering Handoff & Governance** | 1-click export of **Executive Business Case Brief**, **Agentic Solution Design Spec**, **Mermaid BPMN Workflow**, and **RDE Jira Sprint Backlog** with acceptance criteria. |

---

## 5-Minute Executive Walkthrough Script (for Interviews / Case Studies)

1. **Executive Case Study (`Overview`)** — Frame the client problem (e.g., S2P 41% STP, 118h cycle time, $3.4M missed early-pay discounts) and the 360° target operating model.
2. **Process Mining Studio (`Process Mining`)** — Toggle between *Performance Heat*, *Conformance & Rework*, and *AI Target Overlay* on the DFG; click **3-Way Match** or **Exception Triage** to diagnose root causes. Optionally click **Mine Sample CSV** or upload a custom CSV event log to prove live discovery.
3. **AI Readiness & HITL (`AI Readiness`)** — Show the 2×2 quadrant separating deterministic RPA from RAG-grounded agents and HITL Copilots. Adjust a regulatory risk slider live to show how governance boundaries dynamically adapt.
4. **Agentic Pod Simulator (`Agentic Pod`)** — Run **INV-2026-90421 ($48.5K Price Variance)**. Show the fast triage agent, RAG MSA citation (`Section 14.3`), and SOX guardrail pausing at the **HITL Gate** (`>$25K LoA`). Click **Approve & Resume** to watch autonomous SAP release and discount capture.
5. **FinOps & ROI Business Case (`FinOps & ROI`)** — Toggle **Tiered Hybrid Routing** to demonstrate >60% LLM token cost optimization alongside 3-year cash flow, payback period, and KPI realization.
6. **RDE Handoff Pack (`RDE Handoff`)** — Export the **Agentic Solution Spec**, **Mermaid BPMN**, and **Jira Backlog** to show how strategy translates directly into build-ready engineering specs.

---

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

### Optional: Live LLM Mode
Click **Deterministic Sim Mode** in the bottom-left sidebar to switch to **Google Gemini** (`gemini-2.5-flash` / `gemini-2.5-pro`) or **OpenAI** (`gpt-4o-mini` / `gpt-4o`). API keys are stored strictly in browser `localStorage` and never transmitted to any third-party backend.