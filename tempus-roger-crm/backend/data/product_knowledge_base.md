# Tempus AI — Product & Test Knowledge Base

## Company Overview
Tempus leverages one of the industry's largest structured real-world datasets to accelerate precision medicine.
- 8.5M+ de-identified research records
- 1.5M+ records with matched clinical and genomic data
- 2M+ records with imaging data
- 350,000+ whole transcriptomic profiles
- Database is 90x larger than The Cancer Genome Atlas
- Partners with 95% of top 20 pharma oncology companies
- 250+ biopharma partnerships

## Genomic Sequencing Assays

### xT CDx
- Type: FDA-approved 648-gene tissue NGS
- Detects: SNVs, MNVs, INDELs, MSI status
- Matching: Tumor + normal matched sequencing (28% fewer false positives vs tumor-only)
- CDx claims: Colorectal cancer (KRAS/NRAS therapy selection)
- Sample: FFPE tumor tissue + blood/saliva matched normal
- TAT: 7-10 business days
- Use: Therapy selection, tumor profiling, clinical trial matching

### xT
- 648-gene DNA panel, tumor-only or heme malignancies
- Same scope as xT CDx, not FDA CDx labeled

### xR
- Whole-transcriptome RNA sequencing
- Detects: BRAF/RET/MET Exon 14 fusions, altered splicing
- Benefit: 29% more patients identified with actionable fusions vs DNA alone

### xF / xF+
- Type: ctDNA liquid biopsy (blood-based)
- Panels: 105 genes (xF) / 523 genes (xF+)
- Key stat: 9% of patients had unique actionable findings ONLY in liquid biopsy
- TAT: 5-7 business days
- Use: Resistance monitoring, tumor evolution, tissue-unavailable cases

### xG / xG+
- Germline genetic testing: 39 genes (xG) / 76 genes (xG+)
- Powered by Ambry Genetics
- Use: Hereditary cancer risk, inherited cancer syndromes

### xM (MRD)
- Tumor-naive MRD assay
- Use: Colorectal cancer recurrence monitoring
- TAT: 5-7 business days

### xM (NeXT Personal Dx)
- Tumor-informed MRD + IO treatment response monitoring
- Partner: Personalis

## Key Clinical Performance Statistics
- **9%** of patients: unique actionable alterations found ONLY in liquid biopsy (not solid tumor)
- **29%** more patients: actionable fusions identified when RNA sequencing is added
- **28%** reduction: somatic false-positive calls with tumor-normal vs tumor-only analysis
- **JCO Precision Oncology (March 2026)**: 12% of community oncology patients had findings ONLY from advanced features (tumor-normal, RNA, liquid biopsy reflex) — missed by standard in-network NGS

## Algorithmic Tests
- **IPS**: Immune Profile Score (0-100) — predicts immune checkpoint inhibitor response
- **HRD**: Homologous Recombination Deficiency — identifies PARP inhibitor candidates
- **TO**: Tumor Origin — RNA classifier for cancers of unknown primary
- **DPYD**: Fluoropyrimidine (5-FU/capecitabine) toxicity risk
- **UGT1A1**: Irinotecan, sacituzumab govitecan toxicity risk
- **PurIST**: PDAC subtype classifier (Basal vs Classical)

## Biomarker / IHC Tests
MMR, CLDN18, PD-L1, HER2, FOLR1, MGMT, C-MET, 1p/19q

## Platforms

### Tempus Hub
- Ordering, results management, custom cohorts
- Smart reporting: MSK OncoKB + NCCN Guidelines
- Desktop + mobile

### Tempus One
- AI-enabled clinical assistant
- Patient info retrieval, trial discovery, cohort building
- Generative AI over unstructured clinical data

### Tempus Now
- Suite of applications inside the EHR
- Seamless ordering and results without leaving Epic/Cerner
- Structured genomic data directly into Epic Genomics Module

### Tempus Next
- 40+ AI algorithms across 15 cardiovascular diseases
- ~150 hospitals nationwide
- 60,000+ patients screened per month

### Tempus Pixel
- AI radiology: RECIST automation, lesion tracking
- 100+ health systems, 2B+ radiology images processed

### Tempus Lens
- Research analytics platform
- Multimodal: genomics, clinical, imaging, outcomes data

## EHR Integrations
Epic (incl. Genomics Module + Aura), Cerner, Meditech, NextGen, Veradigm, Flatiron OncoEMR, iKnowMed
- 600+ direct data connections across 5,000+ healthcare institutions

## Turnaround Times
| Test | Standard TAT | STAT |
|------|-------------|------|
| xT CDx (CGP) | 7-10 business days | 48-72 hours |
| xF/xF+ (Liquid biopsy) | 5-7 business days | — |
| MRD (xM) | 5-7 business days | — |
On-time delivery rate: **98%**

## Reimbursement & Access Support
- Patient Assistance Program for uninsured/underinsured patients
- Payer coverage cheat sheet by test type
- Provider Relations contact: Dana Kim (prior auth + billing setup)
- Billing & coding lunch-and-learns for coordinator teams

## Neurology & Psychiatry
- **Tempus nP**: PGx test — 13 genes, 90+ variants, 110+ medications
- Conditions: Depression, anxiety, ADHD, bipolar, PTSD, schizophrenia
- Sample: Buccal swab
- **Molecular Psychiatry 2024** (15,000 pts): 87% had actionable PGx findings; 42% had CYP2D6 phenoconversion from drug interactions

## Key Publications
1. **JCO Precision Oncology, March 2026**: 12% of community oncology patients had findings only from advanced features. Use when asked: "Why 648 genes?" or "Why tumor-normal matching?"
2. **ASCO GU 2026**: Tempus xT+xR in prostate cancer validates AI biomarker detects real tumor biology.
3. **Molecular Psychiatry, May 2024**: 87% PGx actionability in 15,000 psychiatric patients.
4. **AANP 2023**: NGS necessary for 7% of PGx cases that array-based genotyping misses.
