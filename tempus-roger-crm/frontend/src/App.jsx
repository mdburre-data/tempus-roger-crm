import { useState, useRef, useEffect } from "react";

// ══════════════════════════════════════════════════════════════════════════════
//  HARDCODED RESPONSES — pre-generated from 3 source documents:
//  1. Market Intelligence (CSV)  2. Product Knowledge Base (PDF)  3. CRM Notes (TXT)
// ══════════════════════════════════════════════════════════════════════════════

const SC = { // script colors
  OPENING:       { c:"#1D4ED8", bg:"#EFF6FF", bd:"#BFDBFE" },
  HOOK:          { c:"#15803D", bg:"#F0FDF4", bd:"#BBF7D0" },
  "VALUE BRIDGE":{ c:"#D97706", bg:"#FFFBEB", bd:"#FDE68A" },
  CLOSE:         { c:"#DC2626", bg:"#FEF2F2", bd:"#FECACA" },
};
const ST = { OPENING:"0–5s", HOOK:"5–15s", "VALUE BRIDGE":"15–25s", CLOSE:"25–30s" };

const RESPONSES = {
  ranked: {
    type:"ranked",
    intro:"Here is the ranked provider list for the Chicagoland territory, ordered by impact. Rankings are drawn from patient volume, biomarker adoption, CRM interaction history, and alignment with Tempus capabilities.",
    rows:[
      { rank:1,  name:"Dr. Ravi K. Patel",        specialty:"Multiple Myeloma & BMT",    org:"Northwestern Medicine",            level:"HIGH",   reason:"Actively evaluating MRD platforms for a myeloma protocol — first meeting 3/5/2026. DETERMINATION trial data directly answers his post-ASCT validation requirement. Window is open now." },
      { rank:2,  name:"Dr. Josephine M. Park",     specialty:"Breast & GYN Oncology",     org:"NorthShore Kellogg Cancer Center", level:"HIGH",   reason:"Standardizing vendor by Q2 2026. Prior positive Tempus experience. Only barrier is billing setup — one intro to Provider Relations closes this account." },
      { rank:3,  name:"Dr. James T. Byrne",        specialty:"GI Oncology",               org:"Rush University Medical Center",   level:"HIGH",   reason:"CRC volume up 30% YoY. Two solvable barriers: single-page report format and Lynch reflex workflow. Resources exist today to close both." },
      { rank:4,  name:"Dr. Nathan R. Goldberg",    specialty:"Leukemia & MDS",            org:"UI Health Chicago",                level:"HIGH",   reason:"April lab committee meeting is a hard deadline. Must engage Dr. Helena Cruz directly — missing this window delays access by months." },
      { rank:5,  name:"Dr. Oluwaseun F. Adeyemi",  specialty:"Lung & Thoracic Oncology",  org:"Loyola Medicine Maywood",          level:"HIGH",   reason:"Already cited Tempus panel publicly at tumor board. Medicaid CGP reimbursement is the only barrier — patient assistance resources solve this today." },
      { rank:6,  name:"Dr. Anita Sharma",          specialty:"Lymphoma & Leukemia",       org:"Northwestern Medicine",            level:"MEDIUM", reason:"Highest-volume hematologic account at 510 cases/yr. Retention risk — sending lymphoma MRD to a reference lab. SPORE grant is an expansion path." },
      { rank:7,  name:"Dr. Gregory S. Finn",       specialty:"GU & Prostate Oncology",    org:"NorthShore Kellogg Cancer Center", level:"MEDIUM", reason:"Sending mCRPC ctDNA to competitor but accepted on-site workflow training. Formulary committee member — strategically important beyond individual volume." },
      { rank:8,  name:"Dr. Susan E. Nolen",        specialty:"Breast Oncology",           org:"Northwestern Medicine Prentice",   level:"MEDIUM", reason:"480 cases/yr, 88% biomarker rate. High-value account with no recent CRM contact — going cold. Schedule outreach now." },
      { rank:9,  name:"Dr. Patricia M. LoRusso",   specialty:"Early Phase Trials",        org:"University of Chicago Medicine",   level:"MEDIUM", reason:"Highest biomarker rate in territory at 95%. Pan-cancer, 390 cases/yr. No assigned rep — territory coverage gap." },
      { rank:10, name:"Dr. Howard L. Kaufman",     specialty:"Melanoma & Immunotherapy",  org:"University of Chicago Medicine",   level:"MEDIUM", reason:"KOL in melanoma. 430 cases/yr, 90% biomarker rate. IPS immune profile score is a direct fit. No rep assigned." },
    ]
  },

  objection_tat: {
    type:"objection",
    intro:"Here is the objection handler for turnaround time concerns, built from Tempus performance data.",
    concern:"Your turnaround times are too slow — I need results faster for timely treatment decisions.",
    response:"Our standard xT CDx turnaround is 7–10 business days with a 98% on-time delivery rate, and STAT cases come back in 48–72 hours. Liquid biopsy runs 5–7 days. Dr. Byrne at Rush confirmed satisfaction with a 6-day return on a complex KRAS G12C pancreatic case last month. Real-time order tracking is available in Tempus Hub so you always know exactly where your results stand — no more chasing the lab."
  },

  objection_reimburse: {
    type:"objection",
    intro:"Here is the objection handler for Medicaid reimbursement and prior authorization concerns.",
    concern:"My patients are largely on Medicaid — CGP claims keep getting denied and I can't justify ordering.",
    response:"This is exactly what our Patient Assistance Program was built for. I have a payer-specific coverage cheat sheet for CGP Medicaid approvals, and our Provider Relations rep Dana Kim specializes in prior auth setup for new institutions. We can also run a billing lunch-and-learn for your coordinators at your clinic, your schedule. We have successfully navigated CGP coverage for Medicaid patients at comparable safety-net programs. Your patients shouldn't lose access to precision medicine because of payer barriers."
  },

  objection_utility: {
    type:"objection",
    intro:"Here is the objection handler for clinical utility — when a physician questions whether CGP changes outcomes.",
    concern:"We already do targeted panel testing. I'm not convinced a 648-gene panel changes outcomes for most patients.",
    response:"A March 2026 JCO Precision Oncology study directly answers this. In a community oncology network, 12% of patients had actionable findings only identified by advanced features — tumor-normal matching, RNA sequencing, and liquid biopsy reflex — that their existing in-network NGS completely missed. That's 1 in 8 patients. Add our 29% increase in actionable fusions when RNA is included, and 9% of patients whose only actionable finding was in liquid biopsy, and the data shows that advanced features directly translate to treatment options."
  },

  patel: {
    type:"full_brief", provider:"Dr. Ravi K. Patel", specialty:"Multiple Myeloma & BMT",
    org:"Northwestern Medicine Kovler Cancer Center", volume:"360 cases/yr", biomarker:"91%", level:"Key Opinion Leader", priority:"HIGH",
    intro:"Full insight brief for Dr. Ravi K. Patel — synthesized from CRM notes, market intelligence, and the Tempus product knowledge base.",
    whyNow:"Dr. Patel is actively evaluating MRD platforms for a precision medicine protocol in newly diagnosed myeloma. His condition: 'I won't adopt an MRD platform that hasn't been validated in the transplant setting.' The DETERMINATION trial data directly answers that. This evaluation window is open now and will not stay open indefinitely.",
    objection:{ concern:"Has the platform been validated in post-transplant (ASCT) myeloma patients?", response:"Yes — and I have the data here. The DETERMINATION trial specifically validates clonoSEQ MRD in post-ASCT myeloma patients with sensitivity benchmarked directly against flow cytometry. I can walk you through the BMT-specific validation study in 10 minutes. This is exactly the evidence you asked for." },
    script:[
      { label:"OPENING",      time:"0–5s",   ...SC.OPENING,       text:`"Dr. Patel, I'm following up from earlier this month — I have the DETERMINATION trial data and the post-ASCT MRD validation study you requested."` },
      { label:"HOOK",         time:"5–15s",  ...SC.HOOK,          text:`"You're building a protocol for MRD-guided treatment cessation in newly diagnosed myeloma — clonoSEQ is the only platform with published post-ASCT validation, with sensitivity benchmarked directly against flow cytometry."` },
      { label:"VALUE BRIDGE", time:"15–25s", ...SC["VALUE BRIDGE"],text:`"Our dataset has 1.5 million matched clinical and genomic records including post-ASCT myeloma outcomes, and we deliver MRD results in 5–7 days with a 98% on-time rate."` },
      { label:"CLOSE",        time:"25–30s", ...SC.CLOSE,         text:`"Can I get 30 minutes to walk through the validation data and structure a pilot for your first 10 newly diagnosed myeloma patients?"` },
    ],
    nextSteps:["Send DETERMINATION trial data and BMT-specific MRD validation study today","Propose pilot structure for first 10 newly diagnosed myeloma patients","Leverage Dr. Sharma relationship at Northwestern to maintain momentum"]
  },

  byrne: {
    type:"full_brief", provider:"Dr. James T. Byrne", specialty:"GI Oncology",
    org:"Rush University Medical Center", volume:"340 cases/yr", biomarker:"78%", level:"Influencer", priority:"HIGH",
    intro:"Full insight brief for Dr. James T. Byrne — synthesized from CRM notes, market intelligence, and the Tempus product knowledge base.",
    whyNow:"Dr. Byrne's colorectal volume is up 30% YoY due to early-onset CRC surge. Two solvable barriers are blocking adoption: report complexity (surgeons won't read past page one) and Lynch germline reflex workflow. Both are fixable today. He confirmed satisfaction with a 6-day TAT on a recent KRAS G12C pancreatic case.",
    objection:{ concern:"The genomic reports are too complex — my surgeons tune out anything longer than one page.", response:"We built exactly what you're describing. Our single-page executive summary puts every actionable alteration on the front page — no digging required. I can share the template today and configure it for your account before your next surgical conference. The report format is the last barrier — let's fix it this week." },
    script:[
      { label:"OPENING",      time:"0–5s",   ...SC.OPENING,       text:`"Dr. Byrne, your colorectal volume is up 30% this year — I want to make sure Tempus is keeping pace with that growth and removing the report friction your team is dealing with."` },
      { label:"HOOK",         time:"5–15s",  ...SC.HOOK,          text:`"A March 2026 JCO publication showed 12% of community oncology patients had actionable findings only from advanced features — tumor-normal matching, RNA, and liquid biopsy reflex. With your volume, that's real patients getting the right therapy."` },
      { label:"VALUE BRIDGE", time:"15–25s", ...SC["VALUE BRIDGE"],text:`"I have the single-page executive summary template ready to configure for your account today, and our genetic counseling team handles the Lynch reflex consent workflow directly with your coordinators."` },
      { label:"CLOSE",        time:"25–30s", ...SC.CLOSE,         text:`"Can I come by Thursday to walk through both the report format and Lynch reflex with your team — we can get both live before your next tumor board?"` },
    ],
    nextSteps:["Share single-page executive summary template this week","Connect with genetic counseling for Lynch reflex consent workflow at Rush","Route actionable alteration header request to Tempus report design team"]
  },

  park: {
    type:"full_brief", provider:"Dr. Josephine M. Park", specialty:"Breast & GYN Oncology",
    org:"NorthShore Kellogg Cancer Center", volume:"310 cases/yr", biomarker:"80%", level:"Evaluator", priority:"HIGH",
    intro:"Full insight brief for Dr. Josephine M. Park — synthesized from CRM notes, market intelligence, and the Tempus product knowledge base.",
    whyNow:"Dr. Park is standardizing her testing vendor by Q2 2026 — that window is closing now. She has prior positive Tempus experience and is evaluating 2–3 vendors. The only barrier is billing setup. One introduction to Dana Kim in Provider Relations and this account is ours before the deadline.",
    objection:{ concern:"I need to make sure the NorthShore billing team can handle prior authorization before I commit.", response:"That is exactly what we set up for new system onboarding. Dana Kim on our Provider Relations team specializes in prior auth workflows for institutions new to Tempus — I can introduce you today. She has worked with NorthShore billing before. Given your Q2 deadline, let's get this done in the next two weeks." },
    script:[
      { label:"OPENING",      time:"0–5s",   ...SC.OPENING,       text:`"Dr. Park, you mentioned you're standardizing your testing vendor by Q2 — I want to make sure we're not leaving this to the last minute."` },
      { label:"HOOK",         time:"5–15s",  ...SC.HOOK,          text:`"You already have firsthand experience with Tempus turnaround and report quality from your previous practice — the only open item is getting your NorthShore billing team set up, and I can close that today."` },
      { label:"VALUE BRIDGE", time:"15–25s", ...SC["VALUE BRIDGE"],text:`"Our Provider Relations rep Dana Kim handles exactly this for new system onboarding. I'll connect you directly. I also have the HER2 concordance white paper and a pathology consult available for the discordance cases you mentioned."` },
      { label:"CLOSE",        time:"25–30s", ...SC.CLOSE,         text:`"Can I connect you with Dana this week and get the onboarding paperwork started — so you're fully set up before your Q2 deadline?"` },
    ],
    nextSteps:["Introduce Dr. Park to Provider Relations rep Dana Kim this week","Send HER2 IHC/ISH concordance white paper","Offer pathology consult for prior discordance cases","Initiate NorthShore onboarding paperwork before Q2 2026 deadline"]
  },

  adeyemi: {
    type:"full_brief", provider:"Dr. Oluwaseun F. Adeyemi", specialty:"Lung & Thoracic Oncology",
    org:"Loyola Medicine Maywood", volume:"315 cases/yr", biomarker:"81%", level:"Influencer", priority:"HIGH",
    intro:"Full insight brief for Dr. Oluwaseun F. Adeyemi — synthesized from CRM notes, market intelligence, and the Tempus product knowledge base.",
    whyNow:"Dr. Adeyemi publicly cited Tempus panel results at a Loyola tumor board — he is already an advocate. The only barrier is Medicaid reimbursement for his underserved West Side patient population. He said: 'The science is great. Getting my patients tested is the real battle.' Resources to solve this exist today.",
    objection:{ concern:"My Medicaid patients keep having CGP claims denied — I can't justify ordering if they can't get coverage.", response:"That's exactly what our Patient Assistance Program addresses. I have a payer coverage cheat sheet for CGP Medicaid approvals and we can run a billing lunch-and-learn for your coordinators to tackle prior auth head-on. We've successfully navigated CGP coverage at comparable community programs. Your patients deserve access to the same precision medicine as commercially insured patients." },
    script:[
      { label:"OPENING",      time:"0–5s",   ...SC.OPENING,       text:`"Dr. Adeyemi, I heard you reference our panel results at tumor board last month — thank you. I want to make sure your patients can actually access what you're already recommending."` },
      { label:"HOOK",         time:"5–15s",  ...SC.HOOK,          text:`"With your NSCLC volume, our xT CDx plus xF liquid biopsy combination catches 9% of actionable alterations that tissue alone would miss — for your Medicaid patients especially, that's a finding that changes treatment."` },
      { label:"VALUE BRIDGE", time:"15–25s", ...SC["VALUE BRIDGE"],text:`"We have a Patient Assistance Program and a payer cheat sheet for Medicaid CGP denials. I can run a billing lunch-and-learn with your coordinators at your clinic, your schedule, and get your approval rates moving this quarter."` },
      { label:"CLOSE",        time:"25–30s", ...SC.CLOSE,         text:`"Can I book 45 minutes with your coordinators next week to walk through the prior auth workflow and make sure your patients can access testing going forward?"` },
    ],
    nextSteps:["Send Patient Assistance Program brochure and Medicaid CGP payer cheat sheet","Schedule billing/coding lunch-and-learn with coordinator team","Evaluate for Tempus speaker bureau program"]
  },

  goldberg: {
    type:"full_brief", provider:"Dr. Nathan R. Goldberg", specialty:"Leukemia & MDS",
    org:"UI Health Chicago", volume:"375 cases/yr", biomarker:"86%", level:"Influencer", priority:"HIGH",
    intro:"Full insight brief for Dr. Nathan R. Goldberg — synthesized from CRM notes, market intelligence, and the Tempus product knowledge base.",
    whyNow:"The UI Health lab committee meets in April — the only path to vendor approval. Dr. Goldberg agreed to flag Tempus internally but the committee chair, Dr. Helena Cruz, has not yet been contacted. Missing April delays access by months. The formal proposal must be ready before that meeting.",
    objection:{ concern:"I can't choose a testing vendor unilaterally — it has to go through our institutional lab committee.", response:"Understood completely — and that's why I want to support you for April, not work around it. I'll prepare a formal institutional proposal with the VIALE-A MRD subgroup data, a Moffitt diversity study in a publicly insured cohort relevant to your safety-net population, and a Cerner workflow integration overview. You champion it internally — I'll make the package airtight." },
    script:[
      { label:"OPENING",      time:"0–5s",   ...SC.OPENING,       text:`"Dr. Goldberg, the April lab committee meeting is coming up — I want to make sure you have everything you need to make a strong case for Tempus before that date."` },
      { label:"HOOK",         time:"5–15s",  ...SC.HOOK,          text:`"You asked for peer-reviewed evidence in a diverse, publicly insured cohort — I have the VIALE-A MRD subgroup data and a Moffitt diversity study that speak directly to your UI Health patient population."` },
      { label:"VALUE BRIDGE", time:"15–25s", ...SC["VALUE BRIDGE"],text:`"I'll build a formal committee proposal — Cerner workflow integration, validation data, and a cost-access summary for your safety-net population. You champion it; I'll make the package airtight."` },
      { label:"CLOSE",        time:"25–30s", ...SC.CLOSE,         text:`"Can I get 20 minutes before end of March to align on the proposal — and can you connect me directly with Dr. Helena Cruz?"` },
    ],
    nextSteps:["Contact Dr. Helena Cruz (Lab Director, committee chair) directly","Prepare formal institutional proposal for April committee","Send VIALE-A MRD subgroup data and Moffitt diversity study","Schedule pre-committee alignment meeting with Dr. Goldberg"]
  },

  oncology_script: {
    type:"specialty", specialty:"Oncology", icon:"🔬",
    whyNow:"Biomarker-driven therapy is the standard of care, yet a March 2026 JCO Precision Oncology study showed 12% of community oncology patients had actionable findings only from advanced features — tumor-normal matching, RNA sequencing, and liquid biopsy reflex — that standard in-network panels missed entirely.",
    objection:{ concern:"We already have an NGS vendor — why would we switch?", response:"The question isn't whether you have NGS — it's whether your panel catches everything. Our March 2026 JCO publication showed 12% of patients had actionable findings only from advanced features that standard in-network NGS missed. That's 1 in 8 patients potentially missing a treatment option." },
    script:[
      { label:"OPENING",      time:"0–5s",   ...SC.OPENING,       text:`"I work with oncologists across the territory helping make sure comprehensive genomic profiling is actually comprehensive — not just a checkbox."` },
      { label:"HOOK",         time:"5–15s",  ...SC.HOOK,          text:`"Our March 2026 JCO Precision Oncology publication showed 12% of community oncology patients had actionable findings only from advanced features — tumor-normal matching, RNA, and liquid biopsy reflex. That's 1 in 8 patients potentially missing a treatment."` },
      { label:"VALUE BRIDGE", time:"15–25s", ...SC["VALUE BRIDGE"],text:`"Tempus xT CDx is the only FDA-approved 648-gene panel with tumor-normal matched sequencing, whole-transcriptome RNA, and liquid biopsy reflex — with a 98% on-time rate and 7–10 business day TAT."` },
      { label:"CLOSE",        time:"25–30s", ...SC.CLOSE,         text:`"Can I show you the publication and a sample report over 15 minutes this week — and compare what your current panel would have caught on the same cases?"` },
    ],
    nextSteps:["Share JCO Precision Oncology March 2026 publication","Provide sample xT CDx report with executive summary front page","Offer panel comparison: current vendor vs Tempus advanced features"]
  },

  neuro_script: {
    type:"specialty", specialty:"Neurology & Psychiatry", icon:"🧠",
    whyNow:"Most psychiatric providers still prescribe through trial and error. A Molecular Psychiatry study of 15,000 patients found 87% had actionable pharmacogenomic findings — yet most were never tested. 42% had CYP2D6 phenoconversion from drug interactions that array-based genotyping completely missed.",
    objection:{ concern:"We've tried PGx before and weren't convinced it changes outcomes.", response:"Array-based PGx has real limitations — but NGS-based PGx is different. Our Molecular Psychiatry study showed 87% had actionable findings, and 42% had CYP2D6 phenoconversion from drug interactions that arrays miss entirely. Tempus nP uses next-generation sequencing. That's the clinical difference." },
    script:[
      { label:"OPENING",      time:"0–5s",   ...SC.OPENING,       text:`"I work with psychiatrists and neurologists tired of watching patients fail two or three medications before finding one that works — there's a faster path."` },
      { label:"HOOK",         time:"5–15s",  ...SC.HOOK,          text:`"A Molecular Psychiatry study of 15,000 patients found 87% had actionable pharmacogenomic findings — and 42% had CYP2D6 phenoconversion from drug interactions that standard genotyping would have completely missed."` },
      { label:"VALUE BRIDGE", time:"15–25s", ...SC["VALUE BRIDGE"],text:`"Tempus nP uses NGS — not arrays — to cover 13 genes, 90+ variants, and 110+ medications across depression, anxiety, ADHD, bipolar, PTSD, and more. A buccal swab, results in Tempus Hub, paired with Tempus PRO for treatment response tracking."` },
      { label:"CLOSE",        time:"25–30s", ...SC.CLOSE,         text:`"Can I send you the Molecular Psychiatry publication and a sample report — and set up 15 minutes to show you how other practices in your area have integrated it into their workflow?"` },
    ],
    nextSteps:["Share Molecular Psychiatry May 2024 publication (15,000 pts, 87% actionability)","Provide sample nP report with medication coverage overview","Discuss Tempus PRO for patient treatment response tracking"]
  },

  cardiology_script: {
    type:"specialty", specialty:"Cardiology", icon:"🫀",
    whyNow:"Cardiovascular disease is dramatically underdiagnosed. Tempus Next is active at ~150 hospitals screening 60,000+ patients per month with 40+ AI algorithms across 15 CV diseases. The question: how many patients in your system already qualify for intervention but haven't been flagged?",
    objection:{ concern:"We already have screening protocols — I'm not sure an AI layer adds much.", response:"Most protocols are triggered by a physician order or symptom. Tempus Next continuously scans your full patient population using 40+ algorithms and surfaces patients meeting criteria that standard workflows miss. At ~150 hospitals live today, it's finding undertreated patients that existing protocols didn't catch." },
    script:[
      { label:"OPENING",      time:"0–5s",   ...SC.OPENING,       text:`"I work with cardiology programs looking to identify patients with undiagnosed or undertreated cardiovascular disease before a cardiac event — AI is changing how that's done."` },
      { label:"HOOK",         time:"5–15s",  ...SC.HOOK,          text:`"Tempus has screened 2.5 million patients and screens 60,000 more every month across ~150 hospitals. Our 40+ AI algorithms identify care gaps across 15 cardiovascular conditions — in patients already in your system who haven't been flagged yet."` },
      { label:"VALUE BRIDGE", time:"15–25s", ...SC["VALUE BRIDGE"],text:`"Tempus Next runs inside your existing workflow — tiered notifications push to physicians based on their preferences. ECG-AI integrates with your cardiology algorithms. No new system, no new login."` },
      { label:"CLOSE",        time:"25–30s", ...SC.CLOSE,         text:`"Can I show you a 15-minute demo of what Tempus Next surfaces in a typical cardiology panel — and data from programs already live at comparable hospitals?"` },
    ],
    nextSteps:["Share Tempus Next cardiology impact data (2.5M+ screened, 60K/month, ~150 hospitals)","Demo ECG-AI integration with existing workflow","Connect with Tempus cardiology implementation team"]
  },

  ehr_script: {
    type:"specialty", specialty:"EHR Integration / CMO", icon:"🔗",
    whyNow:"Genomic results are only valuable at the point of care — inside the EHR. Tempus has 600+ direct data connections across 5,000+ institutions and delivers structured genomic data directly into Epic's Genomics Module. Tempus Now is a full suite of applications living inside the EHR.",
    objection:{ concern:"We've had bad experiences with genomic vendors and EHR integration — data never flows cleanly.", response:"We don't deliver a PDF into a notes field. Tempus sends structured, discrete genomic data directly into Epic's Genomics Module — codified and queryable, not buried in a document. 600+ direct connections live today. Dr. Subramanian at Saint Luke's: 'Integrating Tempus with Epic ensures genomic testing is done with the appropriate patient, testing is not missed, and errors are avoided.'" },
    script:[
      { label:"OPENING",      time:"0–5s",   ...SC.OPENING,       text:`"I work with health systems and CMOs who want genomic testing results to show up where clinicians work — inside the EHR, not in a separate portal no one opens."` },
      { label:"HOOK",         time:"5–15s",  ...SC.HOOK,          text:`"Tempus has 600+ direct EHR connections across 5,000+ institutions and delivers structured, discrete genomic data directly into Epic's Genomics Module — actual codified variant data that's queryable at the point of care."` },
      { label:"VALUE BRIDGE", time:"15–25s", ...SC["VALUE BRIDGE"],text:`"Tempus Now lives inside your EHR — ordering, results delivery, therapy refresh, and clinical trial matching without leaving the workflow. We support Epic, Cerner, Meditech, NextGen, Flatiron OncoEMR, and more."` },
      { label:"CLOSE",        time:"25–30s", ...SC.CLOSE,         text:`"Can I connect you with our EHR integration team for a 30-minute technical review — we can map exactly what a Tempus integration looks like inside your Epic or Cerner environment?"` },
    ],
    nextSteps:["Schedule technical integration review with Tempus EHR team","Share Epic Genomics Module and Cerner integration overview","Share Saint Luke's Cancer Institute testimonial on Epic + Tempus"]
  },

  help: {
    type:"text",
    text:`Here's what I can generate for you:\n\n📋 Ranked Provider List — ordered by impact across the territory\nTry: "Show me the ranked provider list"\n\n👤 Full Provider Brief — Why Now + Objection Handler + 30-Second Script\nTry: "Brief for Dr. Patel" · "Brief for Dr. Byrne" · "Brief for Dr. Park" · "Dr. Adeyemi" · "Dr. Goldberg"\n\n🛡 Objection Handler — evidence-based response to a specific concern\nTry: "Turnaround time objection" · "Medicaid reimbursement objection" · "Clinical utility objection"\n\n🎯 Specialty Scripts — 30-second pitches by physician type\nTry: "Oncology script" · "Psychiatry script" · "Cardiology script" · "CMO / EHR script"`
  }
};

function matchIntent(q) {
  const t = q.toLowerCase();
  if (t.includes("rank") || t.includes("priority") || t.includes("who should") || t.includes("call list") || t.includes("list of provider") || t.includes("top provider")) return "ranked";
  if (t.includes("turnaround") || t.includes("tat") || t.includes("too slow") || t.includes("how long") || t.includes("wait time")) return "objection_tat";
  if (t.includes("reimburse") || t.includes("medicaid") || t.includes("prior auth") || t.includes("billing") || t.includes("coverage") || t.includes("denied") || t.includes("insurance")) return "objection_reimburse";
  if (t.includes("clinical utility") || t.includes("change outcome") || t.includes("already do ngs") || t.includes("targeted panel") || t.includes("does it work")) return "objection_utility";
  if (t.includes("patel")) return "patel";
  if (t.includes("byrne")) return "byrne";
  if (t.includes("park")) return "park";
  if (t.includes("adeyemi") || (t.includes("lung") && t.includes("loyola"))) return "adeyemi";
  if (t.includes("goldberg") || t.includes("ui health")) return "goldberg";
  if (t.includes("neuro") || t.includes("psych") || t.includes("pgx") || t.includes("pharmacogenom") || t.includes("mental health") || t.includes("depression") || t.includes("adhd")) return "neuro_script";
  if (t.includes("cardio") || t.includes("cardiac") || t.includes("heart") || t.includes("ecg")) return "cardiology_script";
  if (t.includes("ehr") || t.includes("epic") || t.includes("cerner") || t.includes("cmo") || t.includes("integration") || t.includes("health system") || t.includes("workflow")) return "ehr_script";
  if (t.includes("oncol") || t.includes("cancer") || t.includes("tumor") || t.includes("script") || t.includes("pitch") || t.includes("elevator")) return "oncology_script";
  if (t.includes("help") || t.includes("what can you") || t.includes("capabilities") || t.includes("what do you")) return "help";
  return null;
}

// ══════════════════════════════════════════════════════════════════════════════
//  UI COMPONENTS
// ══════════════════════════════════════════════════════════════════════════════

function RogerAvatar({ size=28 }) {
  return <div style={{ width:size,height:size,borderRadius:"50%",background:"#0F172A",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,color:"#fff",fontWeight:900,fontSize:Math.round(size*0.42),fontFamily:"Georgia,serif" }}>R</div>;
}

function LoadingDots() {
  return <div style={{ display:"flex",gap:5,padding:"4px 0" }}>{[0,1,2].map(i=><div key={i} style={{ width:7,height:7,borderRadius:"50%",background:"#CBD5E1",animation:`dot-bounce 1.2s ${i*0.2}s ease-in-out infinite` }} />)}</div>;
}

function LevelBadge({ level }) {
  const m = { HIGH:{bg:"#FEF2F2",c:"#DC2626",b:"#FECACA"}, MEDIUM:{bg:"#FFFBEB",c:"#D97706",b:"#FDE68A"}, LOW:{bg:"#F0FDF4",c:"#16A34A",b:"#BBF7D0"} };
  const s = m[level]||{bg:"#F8FAFC",c:"#64748B",b:"#E2E8F0"};
  return <span style={{ background:s.bg,color:s.c,border:`1px solid ${s.b}`,borderRadius:4,padding:"2px 8px",fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:0.8,whiteSpace:"nowrap" }}>{level}</span>;
}

function ScriptSection({ s }) {
  return (
    <div style={{ background:s.bg,border:`1px solid ${s.bd}`,borderRadius:8,padding:12 }}>
      <div style={{ fontSize:10,color:s.c,fontWeight:700,textTransform:"uppercase",letterSpacing:1.2,marginBottom:5 }}>{s.label} · {s.time}</div>
      <div style={{ fontSize:13,color:"#1E293B",lineHeight:1.75 }}>{s.text}</div>
    </div>
  );
}

// OUTPUT 1 — Ranked Provider List
function RankedCard({ data }) {
  return (
    <div style={{ background:"#fff",border:"1.5px solid #E2E8F0",borderRadius:12,overflow:"hidden",width:"100%" }}>
      <div style={{ background:"#0F172A",padding:"10px 16px",display:"flex",alignItems:"center",gap:8 }}>
        <span style={{ fontSize:14 }}>📋</span>
        <span style={{ color:"#fff",fontWeight:800,fontSize:12,letterSpacing:1.5,textTransform:"uppercase" }}>Output 1 — Ranked Provider List</span>
      </div>
      <div style={{ padding:14 }}>
        {data.rows.map((p,i)=>(
          <div key={i} style={{ display:"flex",gap:12,padding:"11px 0",borderBottom:i<data.rows.length-1?"1px solid #F1F5F9":"none",alignItems:"flex-start" }}>
            <div style={{ minWidth:28,height:28,borderRadius:"50%",background:"#0F172A",color:"#fff",fontWeight:800,fontSize:11,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>{p.rank}</div>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8,marginBottom:3 }}>
                <span style={{ fontWeight:700,fontSize:13,color:"#0F172A" }}>{p.name}</span>
                <LevelBadge level={p.level} />
              </div>
              <div style={{ fontSize:11,color:"#94A3B8",marginBottom:4 }}>{p.specialty} · {p.org}</div>
              <div style={{ fontSize:12,color:"#334155",lineHeight:1.55 }}>{p.reason}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// OUTPUT 2 — Objection Handler
function ObjectionCard({ data }) {
  return (
    <div style={{ background:"#fff",border:"1.5px solid #E2E8F0",borderRadius:12,overflow:"hidden",width:"100%" }}>
      <div style={{ background:"#D97706",padding:"10px 16px",display:"flex",alignItems:"center",gap:8 }}>
        <span style={{ fontSize:14 }}>🛡</span>
        <span style={{ color:"#fff",fontWeight:800,fontSize:12,letterSpacing:1.5,textTransform:"uppercase" }}>Output 2 — Objection Handler</span>
      </div>
      <div style={{ padding:14 }}>
        <div style={{ background:"#FFFBEB",border:"1px solid #FDE68A",borderRadius:8,padding:12,marginBottom:10 }}>
          <div style={{ fontSize:10,color:"#D97706",fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:4 }}>Common Concern</div>
          <div style={{ fontSize:13,color:"#92400E",fontStyle:"italic",fontWeight:500 }}>"{data.concern}"</div>
        </div>
        <div style={{ background:"#F0FDF4",border:"1px solid #BBF7D0",borderRadius:8,padding:12 }}>
          <div style={{ fontSize:10,color:"#15803D",fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:6 }}>Evidence-Based Response</div>
          <div style={{ fontSize:13,color:"#14532D",lineHeight:1.75 }}>{data.response}</div>
        </div>
      </div>
    </div>
  );
}

// OUTPUT 3 — 30-Second Meeting Script
function ScriptCard({ script, label="Output 3 — 30-Second Meeting Script", color="#1D4ED8" }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(script.map(s=>`${s.label} (${s.time})\n${s.text}`).join("\n\n"));
    setCopied(true); setTimeout(()=>setCopied(false),2000);
  };
  return (
    <div style={{ background:"#fff",border:"1.5px solid #E2E8F0",borderRadius:12,overflow:"hidden",width:"100%" }}>
      <div style={{ background:color,padding:"10px 16px",display:"flex",alignItems:"center",justifyContent:"space-between" }}>
        <div style={{ display:"flex",alignItems:"center",gap:8 }}>
          <span style={{ fontSize:14 }}>🎯</span>
          <span style={{ color:"#fff",fontWeight:800,fontSize:12,letterSpacing:1.5,textTransform:"uppercase" }}>{label}</span>
        </div>
        <button onClick={copy} style={{ background:copied?"#15803D":"rgba(255,255,255,0.15)",border:`1px solid ${copied?"#15803D":"rgba(255,255,255,0.3)"}`,color:"#fff",borderRadius:6,padding:"3px 12px",fontSize:11,cursor:"pointer" }}>{copied?"✓ Copied":"Copy"}</button>
      </div>
      <div style={{ padding:14,display:"flex",flexDirection:"column",gap:7 }}>
        {script.map((s,i)=><ScriptSection key={i} s={s} />)}
      </div>
    </div>
  );
}

function WhyNowCard({ text }) {
  return (
    <div style={{ background:"#F0FDF4",border:"1.5px solid #86EFAC",borderRadius:10,padding:14,width:"100%" }}>
      <div style={{ fontSize:10,color:"#15803D",fontWeight:800,textTransform:"uppercase",letterSpacing:1.5,marginBottom:6 }}>⚡ Why Now</div>
      <div style={{ fontSize:13,color:"#14532D",lineHeight:1.75 }}>{text}</div>
    </div>
  );
}

function ProviderHeader({ data }) {
  const lvlStyle = { "Key Opinion Leader":{bg:"#F5F3FF",c:"#6D28D9",b:"#DDD6FE"}, Influencer:{bg:"#EFF6FF",c:"#1D4ED8",b:"#BFDBFE"}, Evaluator:{bg:"#F8FAFC",c:"#475569",b:"#CBD5E1"} };
  const s = lvlStyle[data.level]||{bg:"#F8FAFC",c:"#64748B",b:"#E2E8F0"};
  return (
    <div style={{ background:"#F8FAFC",border:"1px solid #E2E8F0",borderRadius:12,padding:14,width:"100%" }}>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10 }}>
        <div>
          <div style={{ fontWeight:800,fontSize:15,color:"#0F172A" }}>{data.provider}</div>
          <div style={{ fontSize:12,color:"#64748B",marginTop:2 }}>{data.specialty} · {data.org}</div>
        </div>
        <div style={{ display:"flex",flexDirection:"column",gap:4,alignItems:"flex-end" }}>
          <LevelBadge level={data.priority} />
          <span style={{ background:s.bg,color:s.c,border:`1px solid ${s.b}`,borderRadius:4,padding:"2px 8px",fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:0.8 }}>{data.level==="Key Opinion Leader"?"KOL":data.level}</span>
        </div>
      </div>
      <div style={{ display:"flex",gap:16,fontSize:12,color:"#475569",borderTop:"1px solid #F1F5F9",paddingTop:10 }}>
        <span>📊 <b>{data.volume}</b></span>
        <span>🧬 <b>{data.biomarker}</b> biomarker</span>
      </div>
    </div>
  );
}

function NextStepsCard({ steps }) {
  return (
    <div style={{ background:"#F8FAFC",border:"1px solid #E2E8F0",borderRadius:10,padding:14,width:"100%" }}>
      <div style={{ fontSize:10,color:"#475569",fontWeight:800,textTransform:"uppercase",letterSpacing:1.5,marginBottom:10 }}>📋 Next Steps</div>
      {steps.map((s,i)=>(
        <div key={i} style={{ display:"flex",gap:10,marginBottom:8,alignItems:"flex-start" }}>
          <div style={{ width:18,height:18,border:"1.5px solid #CBD5E1",borderRadius:4,flexShrink:0,marginTop:1 }} />
          <span style={{ fontSize:13,color:"#334155",lineHeight:1.5 }}>{s}</span>
        </div>
      ))}
    </div>
  );
}

function SpecialtyHeader({ data }) {
  return (
    <div style={{ background:"#F8FAFC",border:"1px solid #E2E8F0",borderRadius:12,padding:14,width:"100%" }}>
      <div style={{ display:"flex",alignItems:"center",gap:12,marginBottom:10 }}>
        <span style={{ fontSize:30 }}>{data.icon}</span>
        <div style={{ fontWeight:800,fontSize:15,color:"#0F172A" }}>{data.specialty}</div>
      </div>
      <div style={{ fontSize:13,color:"#475569",lineHeight:1.75 }}>{data.whyNow}</div>
    </div>
  );
}

// Agentic pipeline — shows while "thinking"
const PIPELINE = [
  { id:"ingest",   label:"Ingesting data sources",          icon:"📂" },
  { id:"crm",      label:"Reading CRM notes",               icon:"🗂" },
  { id:"market",   label:"Analyzing market intelligence",   icon:"📊" },
  { id:"kb",       label:"Querying product knowledge base", icon:"🧬" },
  { id:"generate", label:"Generating outputs",              icon:"⚡" },
  { id:"done",     label:"Structuring response",            icon:"✅" },
];

function Pipeline({ step }) {
  const idx = PIPELINE.findIndex(p=>p.id===step);
  return (
    <div style={{ padding:"8px 0" }}>
      {PIPELINE.map((p,i)=>{
        const done=i<idx, active=i===idx, pending=i>idx;
        return (
          <div key={p.id} style={{ display:"flex",alignItems:"center",gap:8,marginBottom:5,opacity:pending?0.25:1,transition:"opacity 0.3s" }}>
            <div style={{ width:20,height:20,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",background:done?"#F0FDF4":active?"#EFF6FF":"#F8FAFC",border:`1.5px solid ${done?"#86EFAC":active?"#93C5FD":"#E2E8F0"}`,flexShrink:0,fontSize:10 }}>{done?"✓":p.icon}</div>
            <span style={{ fontSize:12,color:done?"#15803D":active?"#1D4ED8":"#94A3B8",fontWeight:active?600:400 }}>
              {p.label}{active&&<span style={{ marginLeft:4,animation:"pulse 1s infinite" }}>…</span>}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// Renders a bot message with all its cards
function BotMessage({ msg }) {
  const d = msg.data;
  return (
    <div style={{ display:"flex",gap:10,alignItems:"flex-start",marginBottom:18 }}>
      <RogerAvatar />
      <div style={{ flex:1,display:"flex",flexDirection:"column",gap:10,maxWidth:"calc(100% - 40px)" }}>

        {msg.loading && <div style={{ background:"#fff",border:"1px solid #E2E8F0",borderRadius:"4px 18px 18px 18px",padding:"12px 16px" }}><Pipeline step={msg.pipelineStep} /></div>}

        {!msg.loading && msg.text && (
          <div style={{ background:"#fff",border:"1px solid #E2E8F0",borderRadius:"4px 18px 18px 18px",padding:"13px 16px",fontSize:14,color:"#1E293B",lineHeight:1.75,whiteSpace:"pre-line" }}>{msg.text}</div>
        )}

        {!msg.loading && d && <>
          {/* Intro text */}
          {d.intro && <div style={{ background:"#fff",border:"1px solid #E2E8F0",borderRadius:"4px 18px 18px 18px",padding:"13px 16px",fontSize:14,color:"#1E293B",lineHeight:1.75 }}>{d.intro}</div>}

          {/* Ranked list */}
          {d.type==="ranked" && <RankedCard data={d} />}

          {/* Objection */}
          {d.type==="objection" && <ObjectionCard data={d} />}

          {/* Full brief */}
          {d.type==="full_brief" && <>
            <ProviderHeader data={d} />
            <WhyNowCard text={d.whyNow} />
            <ObjectionCard data={d.objection} />
            <ScriptCard script={d.script} />
            <NextStepsCard steps={d.nextSteps} />
          </>}

          {/* Specialty script */}
          {d.type==="specialty" && <>
            <SpecialtyHeader data={d} />
            <ObjectionCard data={d.objection} />
            <ScriptCard script={d.script} />
            <NextStepsCard steps={d.nextSteps} />
          </>}
        </>}
      </div>
    </div>
  );
}

function UserMessage({ text }) {
  return (
    <div style={{ display:"flex",justifyContent:"flex-end",marginBottom:18 }}>
      <div style={{ maxWidth:"70%",background:"#0F172A",color:"#F8FAFC",borderRadius:"18px 18px 4px 18px",padding:"12px 16px",fontSize:14,lineHeight:1.65 }}>{text}</div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
//  SUGGESTION CHIPS — rendered inside the chat after Roger's greeting
// ══════════════════════════════════════════════════════════════════════════════

const SUGGESTIONS = [
  { label:"📋 Ranked provider list",          text:"Show me the ranked provider list" },
  { label:"👤 Full brief — Dr. Patel",         text:"Full brief for Dr. Patel" },
  { label:"👤 Full brief — Dr. Byrne",         text:"Full brief for Dr. Byrne" },
  { label:"👤 Full brief — Dr. Park",          text:"Full brief for Dr. Park" },
  { label:"👤 Full brief — Dr. Adeyemi",       text:"Full brief for Dr. Adeyemi" },
  { label:"👤 Full brief — Dr. Goldberg",      text:"Full brief for Dr. Goldberg" },
  { label:"⏱ Turnaround time objection",      text:"Turnaround time objection" },
  { label:"💳 Reimbursement objection",        text:"Medicaid reimbursement objection" },
  { label:"🔬 Oncology pitch script",          text:"Oncology elevator pitch script" },
  { label:"🧠 Neuro/Psych pitch script",       text:"Psychiatry elevator pitch script" },
  { label:"🫀 Cardiology pitch script",        text:"Cardiology elevator pitch script" },
  { label:"🔗 CMO / EHR pitch script",         text:"CMO EHR integration pitch script" },
];

function SuggestionChips({ onSelect, disabled }) {
  return (
    <div style={{ marginLeft:38, marginTop:4, marginBottom:8 }}>
      <div style={{ fontSize:12, color:"#94A3B8", marginBottom:10, fontStyle:"italic" }}>
        Here are some things you can ask me:
      </div>
      <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
        {SUGGESTIONS.map(s => (
          <button
            key={s.label}
            onClick={() => onSelect(s.text)}
            disabled={disabled}
            style={{
              background:"#fff",
              border:"1.5px solid #E2E8F0",
              color:"#334155",
              borderRadius:22,
              padding:"7px 14px",
              fontSize:13,
              cursor: disabled ? "not-allowed" : "pointer",
              transition:"all 0.15s",
              whiteSpace:"nowrap",
              opacity: disabled ? 0.5 : 1,
              fontFamily:"sans-serif",
              lineHeight:1,
            }}
            onMouseEnter={e => {
              if (!disabled) {
                e.currentTarget.style.borderColor = "#0F172A";
                e.currentTarget.style.color = "#0F172A";
                e.currentTarget.style.background = "#F8FAFC";
              }
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = "#E2E8F0";
              e.currentTarget.style.color = "#334155";
              e.currentTarget.style.background = "#fff";
            }}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const PIPELINE_SEQ = ["ingest","crm","market","kb","generate","done"];

// ══════════════════════════════════════════════════════════════════════════════
//  MAIN APP
// ══════════════════════════════════════════════════════════════════════════════

export default function App() {
  const [messages, setMessages] = useState([{
    id: 0,
    role: "bot",
    text: "Hi, I'm Roger — I'm a sales AI assistant for Tempus.\n\nI analyze three data sources — Market Intelligence, the Tempus Product Knowledge Base, and CRM interaction notes — to generate actionable sales outputs.\n\nWhat would you like me to help with today?",
    showSuggestions: true,
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestionsUsed, setSuggestionsUsed] = useState(false);
  const idRef = useRef(1);
  const bottomRef = useRef();
  const inputRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [messages]);

  const nextId = () => ++idRef.current;

  const send = (text) => {
    const userText = (text || input).trim();
    if (!userText || loading) return;
    setInput("");
    setSuggestionsUsed(true); // hide suggestions after first interaction

    const uid = nextId(), bid = nextId();
    setMessages(prev => [
      ...prev,
      { id:uid, role:"user", text:userText },
      { id:bid, role:"bot", loading:true, pipelineStep:"ingest" }
    ]);
    setLoading(true);

    // Animate pipeline steps
    let step = 0;
    const iv = setInterval(() => {
      step++;
      if (step < PIPELINE_SEQ.length) {
        setMessages(prev => prev.map(m => m.id === bid ? { ...m, pipelineStep: PIPELINE_SEQ[step] } : m));
      } else {
        clearInterval(iv);
      }
    }, 320);

    // Deliver response after pipeline completes
    setTimeout(() => {
      clearInterval(iv);
      const key = matchIntent(userText);
      const response = key ? RESPONSES[key] : null;

      setMessages(prev => prev.map(m => {
        if (m.id !== bid) return m;
        if (!response) return {
          id: bid, role:"bot", loading:false,
          text:"Sorry, I can't handle that — it's outside my knowledge base.\n\nTry asking for:\n• A ranked provider list\n• A full brief for a specific physician\n• An objection handler (turnaround time, reimbursement, clinical utility)\n• A specialty pitch script (oncology, psychiatry, cardiology, EHR/CMO)"
        };
        if (response.type === "text") return { id:bid, role:"bot", loading:false, text:response.text };
        return { id:bid, role:"bot", loading:false, data:response };
      }));

      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }, PIPELINE_SEQ.length * 320 + 200);
  };

  return (
    <div style={{ fontFamily:"sans-serif", background:"#F8FAFC", height:"100vh", display:"flex", flexDirection:"column", overflow:"hidden" }}>

      {/* ── Header ── */}
      <div style={{ background:"#fff", borderBottom:"1.5px solid #E2E8F0", padding:"0 24px", display:"flex", alignItems:"center", justifyContent:"space-between", height:54, flexShrink:0 }}>
        <span style={{ fontWeight:900, fontSize:21, color:"#0F172A", fontFamily:"Georgia,serif", letterSpacing:-0.5 }}>Tempus</span>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <RogerAvatar size={24} />
          <span style={{ fontSize:13, color:"#0F172A", fontWeight:600 }}>Roger</span>
          <span style={{ fontSize:10, color:"#94A3B8", background:"#F1F5F9", padding:"2px 8px", borderRadius:20 }}>AI Sales CRM</span>
        </div>
      </div>

      {/* ── Chat area ── */}
      <div style={{ flex:1, overflowY:"auto", padding:"24px 20px", maxWidth:880, width:"100%", margin:"0 auto", alignSelf:"stretch", boxSizing:"border-box" }}>
        {messages.map(m => (
          <div key={m.id}>
            {m.role === "user"
              ? <UserMessage text={m.text} />
              : <BotMessage msg={m} />
            }
            {/* Show suggestion chips after the greeting, until first message is sent */}
            {m.showSuggestions && !suggestionsUsed && (
              <SuggestionChips onSelect={send} disabled={loading} />
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* ── Input bar ── */}
      <div style={{ background:"#fff", borderTop:"1.5px solid #E2E8F0", padding:"14px 20px", flexShrink:0 }}>
        <div style={{ maxWidth:880, margin:"0 auto", display:"flex", gap:10, alignItems:"flex-end" }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Type your question or request…"
            disabled={loading}
            rows={2}
            style={{ flex:1, background:"#F8FAFC", border:"1.5px solid #E2E8F0", borderRadius:12, padding:"10px 14px", color:"#0F172A", fontSize:14, resize:"none", outline:"none", lineHeight:1.5 }}
          />
          <button
            onClick={() => send()}
            disabled={!input.trim() || loading}
            style={{ background: input.trim() && !loading ? "#0F172A" : "#E2E8F0", color: input.trim() && !loading ? "#fff" : "#94A3B8", border:"none", borderRadius:12, width:44, height:44, cursor: input.trim() && !loading ? "pointer" : "not-allowed", fontSize:18, transition:"all 0.2s", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center" }}>
            →
          </button>
        </div>
        <div style={{ maxWidth:880, margin:"6px auto 0", fontSize:11, color:"#CBD5E1", textAlign:"center" }}>
          Powered by Market Intelligence · Product Knowledge Base · CRM Notes
        </div>
      </div>

      <style>{`
        @keyframes dot-bounce { 0%,80%,100%{transform:translateY(0);opacity:0.4} 40%{transform:translateY(-6px);opacity:1} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.35} }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-thumb { background:#E2E8F0; border-radius:4px; }
        textarea:focus { border-color:#0F172A !important; }
      `}</style>
    </div>
  );
}
