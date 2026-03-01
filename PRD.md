# Product Requirements Document

## 1. Purpose

This document converts `MVP_PLAN.md` into an executable MVP definition for a Reddit-based cybersecurity analysis platform focused on high-confidence, explainable, UAE-first threat intelligence.

The MVP goal is not broad social monitoring. The MVP goal is to help a security analyst move from noisy Reddit discussion to an evidence-backed case, decide whether it matters, and generate a response output with less manual triage.

## 2. Product Goal

Deliver an analyst-grade system that:

- ingests selected Reddit cyber-relevant posts and comments
- detects high-value threat signals with high precision
- explains why each signal was elevated
- highlights UAE relevance by default
- supports analyst validation and response drafting

## 3. MVP Scope

### In scope

- curated Reddit subreddit ingestion
- post and comment normalization
- cyber relevance classification
- threat category classification
- entity extraction and normalization
- event clustering and duplicate suppression
- confidence, severity, urgency, novelty, and regional relevance scoring
- UAE relevance model
- live analyst alert queue
- analyst case page with evidence and rationale
- analyst validation status
- advisory and internal summary generation
- watchlists and alert subscriptions
- UAE trends and UAE-vs-global comparison views

### Out of scope

- full Reddit-wide ingestion
- dark web ingestion
- X, Telegram, Discord, or forum ingestion
- SIEM or SOAR replacement workflows
- multi-tenant RBAC complexity beyond MVP basics
- full case management suite
- customer-specific model training

## 4. Primary Users

### Primary users

- threat intelligence analysts
- SOC analysts
- incident responders
- cyber advisory consultants

### Primary buyers

- cybersecurity consulting firms
- MSSPs
- threat intelligence teams
- digital risk protection teams

## 5. Core User Workflows

### Workflow A: Triage new alerts

1. Analyst opens the default UAE alert queue.
2. Analyst filters by confidence, severity, threat type, or sector.
3. Analyst scans alert cards with title, summary, rationale, source count, and score breakdown.
4. Analyst opens a case page for a promising alert.
5. Analyst reviews evidence, corroboration, entities, and why the alert is regionally relevant.
6. Analyst marks the case as validated, dismissed, or escalated.

### Workflow B: Investigate a case

1. Analyst opens a case page from the queue.
2. Analyst reads executive and analyst summaries.
3. Analyst reviews source lineage, evidence snippets, and discussion timeline.
4. Analyst checks novelty, corroboration count, and debunk or contradiction indicators.
5. Analyst decides whether the case is a new incident, rumor, resurfaced event, or duplicate.
6. Analyst updates review status and adds notes.

### Workflow C: Produce response outputs

1. Analyst opens a validated or machine-prioritized case.
2. Analyst selects `internal escalation note`, `client advisory`, or `analyst summary`.
3. System pre-fills a draft using the case evidence, region context, and recommended actions.
4. Analyst edits the draft and exports or copies the output.

### Workflow D: Monitor UAE trends

1. Analyst opens the UAE dashboard.
2. Analyst reviews top threat categories, affected sectors, and emerging issues.
3. Analyst compares UAE chatter with global chatter for the same category.
4. Analyst opens related cases or adds entities to watchlists.

## 6. MVP Pages

### 6.1 Alert Queue

Purpose:
Show prioritized, explainable alerts for analyst triage.

Required components:

- region selector with `UAE` default
- filters for confidence, severity, urgency, threat type, sector, language, review status, and source tier
- sortable alert table or card feed
- saved searches
- watchlist quick filters

Alert card fields:

- alert title
- one-sentence analyst summary
- threat category
- confidence score and label
- severity score and label
- urgency score and label
- regional relevance score and target region
- affected entities and sector
- source count
- corroboration count
- first seen
- last updated
- review status
- why surfaced

### 6.2 Case Page

Purpose:
Provide a single-screen investigation surface for one clustered event.

Required sections:

- executive summary
- analyst summary
- why this matters
- confidence breakdown
- regional relevance rationale
- extracted entities
- evidence panel with source snippets
- discussion evolution timeline
- related posts and related cases
- recommended next actions
- analyst notes and workflow status

### 6.3 UAE Dashboard

Purpose:
Expose UAE-specific threat posture and make regional specialization visible.

Required components:

- top UAE alerts
- UAE threat volume by category
- top affected sectors
- top targeted organizations or watchlist entities
- UAE vs global trend comparison
- language split for Arabic and English content
- emerging scam patterns view

### 6.4 Watchlists

Purpose:
Allow analysts to follow organizations, sectors, keywords, and threat categories.

Required components:

- watchlist entity creation
- threat category subscriptions
- region-specific subscriptions
- alert routing preferences

### 6.5 Response Draft View

Purpose:
Convert a case into reusable operational outputs.

Required components:

- analyst summary draft
- internal escalation note draft
- client advisory draft
- evidence export payload
- editable recommended actions

### 6.6 Executive Summary View

Purpose:
Present validated high-confidence cases for leadership or pilot demos.

Required components:

- validated high-confidence alerts only
- trend direction
- affected sectors
- notable emerging issues
- exportable summary text

## 7. Data Objects and Schemas

### 7.1 Source

Fields:

- `source_id`
- `platform` = `reddit`
- `subreddit`
- `source_tier` = `tier_1 | tier_2 | tier_3`
- `priority_level`
- `health_status`

### 7.2 Reddit Item

Fields:

- `item_id`
- `item_type` = `post | comment`
- `parent_post_id`
- `parent_comment_id`
- `author_name`
- `author_created_at`
- `created_at`
- `edited_at`
- `deleted_at`
- `permalink`
- `title`
- `body_text`
- `language`
- `score`
- `num_comments`
- `subreddit`

### 7.3 Extracted Entity

Fields:

- `entity_id`
- `entity_type` = `organization | sector | geography | cve | malware | campaign | ioc | scam_type | victim_group | telecom_provider | bank | public_sector_body`
- `raw_value`
- `normalized_value`
- `confidence`
- `span_text`

### 7.4 Case

Fields:

- `case_id`
- `title`
- `threat_category`
- `case_status` = `open | machine_prioritized | analyst_validated | dismissed | escalated`
- `summary_analyst`
- `summary_executive`
- `why_it_matters`
- `first_seen_at`
- `last_updated_at`
- `primary_region`
- `primary_sector`
- `affected_entities`
- `is_new_event`
- `is_resurfaced_event`
- `is_duplicate_cluster`

### 7.5 Evidence Record

Fields:

- `evidence_id`
- `case_id`
- `item_id`
- `evidence_type` = `claim | indicator | corroboration | contradiction | debunk | contextual_reference`
- `snippet`
- `snippet_start_offset`
- `snippet_end_offset`
- `evidence_strength`
- `captured_at`

### 7.6 Alert

Fields:

- `alert_id`
- `case_id`
- `confidence_score`
- `severity_score`
- `urgency_score`
- `novelty_score`
- `regional_relevance_score`
- `sector_relevance_score`
- `priority_band` = `critical | high | medium | low`
- `why_surfaced`
- `corroboration_count`
- `source_count`
- `review_status`

### 7.7 Score Breakdown

Fields:

- `score_breakdown_id`
- `case_id`
- `source_quality_score`
- `author_reputation_score`
- `cyber_language_score`
- `evidence_density_score`
- `corroboration_score`
- `recency_score`
- `external_alignment_score`
- `novelty_score`
- `contradiction_penalty`
- `meme_penalty`
- `sarcasm_penalty`
- `duplicate_penalty`
- `final_confidence_score`
- `rationale_text`

### 7.8 Watchlist

Fields:

- `watchlist_id`
- `watch_type` = `organization | keyword | threat_category | sector | geography`
- `normalized_value`
- `region_scope`
- `subscriber`
- `delivery_mode`

## 8. Scoring Logic

### 8.1 Confidence score

Objective:
Estimate whether a case is likely real, cyber-relevant, and worth analyst attention.

Inputs:

- source tier
- author reputation features
- cyber-language quality
- evidence density
- corroboration count
- temporal recency
- external reference alignment
- contradiction or debunk signals
- spam, bot, meme, sarcasm, and repost indicators

Initial weighting:

- source quality: 20%
- cyber-language quality: 15%
- evidence density: 20%
- corroboration: 20%
- recency: 10%
- external alignment: 10%
- penalties combined: -25% maximum impact
- author reputation: 5%

Score bands:

- `85-100`: high confidence
- `70-84`: medium confidence
- `50-69`: weak but reviewable
- `<50`: suppressed from priority queue

### 8.2 Severity score

Objective:
Estimate likely business or security impact if the case is true.

Factors:

- threat category
- affected sector criticality
- affected organization type
- evidence of active exploitation, extortion, or account compromise
- breadth of potential victims
- mention of financial loss, outage, or sensitive data exposure

### 8.3 Urgency score

Objective:
Estimate whether action is time-sensitive.

Factors:

- time since first sighting
- evidence of ongoing campaign
- multiple new corroborating posts in short time window
- indicators suggesting active victimization
- exploitability or active phishing language

### 8.4 Novelty score

Objective:
Differentiate new or emerging events from recycled incidents.

Factors:

- similarity to known prior cases
- age of referenced incident
- language indicating a fresh observation
- new entities, new targets, or new infrastructure

### 8.5 Regional relevance score

Objective:
Measure how strongly a case maps to UAE or another selected region.

Factors:

- direct mention of UAE, emirates, cities, or `.ae`
- presence of UAE institutions or brands
- currency references such as AED
- phone number, telecom, or delivery context tied to UAE
- Arabic or mixed Arabic-English content consistent with UAE targeting
- sector and organization matches in UAE dictionaries

Regional score bands:

- `80-100`: directly UAE-targeted
- `60-79`: regionally relevant with moderate evidence
- `40-59`: indirect UAE implications
- `<40`: global or unlocalized

### 8.6 Priority queue rule

Cases appear in the priority queue only if all conditions are met:

- confidence score >= 70
- severity score >= 50 or urgency score >= 60
- not marked as duplicate cluster
- not suppressed by high contradiction or meme penalties

Cases with `confidence 50-69` remain searchable but do not appear in the default top queue.

## 9. Classification and Processing Requirements

### 9.1 Ingestion requirements

- ingest selected posts and comments from curated subreddits
- preserve thread relationships
- preserve edit and deletion state where possible
- store timestamps and engagement metadata
- support near-real-time polling for priority sources

### 9.2 Processing requirements

- classify `cyber` vs `non-cyber`
- classify threat category
- detect language
- extract entities
- cluster related items into cases
- suppress duplicates
- distinguish rumor from evidence-backed claims
- distinguish new events from resurfaced historical incidents

### 9.3 Explainability requirements

Every surfaced alert must expose:

- top evidence snippets
- source quality tier
- corroboration count
- novelty indicator
- confidence factor breakdown
- region rationale
- recommended next step

## 10. Threat Taxonomy

### 10.1 Highest-priority global categories

- phishing campaign
- account compromise
- credential theft or abuse
- ransomware or extortion
- malware observation
- exploit discussion
- vulnerability weaponization
- banking or payment fraud
- telecom or SMS scam
- crypto theft or wallet compromise
- impersonation campaign

### 10.2 UAE-priority categories

- UAE bank phishing
- UAE fake payment page
- UAE telecom impersonation
- UAE delivery or customs scam
- UAE immigration, visa, ID, or job fraud
- UAE WhatsApp scam
- UAE SMS scam
- UAE Arabic-English phishing lure
- UAE crypto investment fraud
- UAE public-sector impersonation

## 11. UAE Regional Taxonomy

### 11.1 Geography

- country: `UAE`, `United Arab Emirates`, `Emirates`
- emirates: `Abu Dhabi`, `Dubai`, `Sharjah`, `Ajman`, `Ras Al Khaimah`, `Fujairah`, `Umm Al Quwain`
- city aliases and common short forms where relevant

### 11.2 Sectors

- banking and financial services
- telecom and ISP
- public sector and regulators
- aviation and airports
- logistics and delivery
- e-commerce and retail
- energy and utilities
- healthcare
- education
- crypto and fintech

### 11.3 Organization classes

- banks
- telecom providers
- ministries and regulators
- airlines and airports
- delivery platforms
- major marketplaces
- major government-linked enterprises

### 11.4 Regional signals

- `.ae` domains
- AED currency references
- UAE phone numbering context
- UAE-specific SMS or WhatsApp language
- Arabic-English mixed phrasing
- mentions of local services, customs, visa, Emirates ID, or delivery workflows

### 11.5 MVP taxonomy source files to create later

- UAE organization dictionary
- UAE sector dictionary
- UAE location alias dictionary
- UAE scam pattern dictionary
- bilingual keyword lists for Arabic and English detection

## 12. Non-Functional Requirements

### Accuracy

- prioritize precision over recall for top alerts
- expose scoring rationale for every surfaced alert
- suppress obvious sarcasm, memes, and recycled posts

### Latency

- new high-priority source items should be processed into alerts within 15 minutes of ingestion during MVP

### Auditability

- every alert must trace back to its source posts and comments
- every score must preserve factor-level components

### Usability

- analyst should reach an evidence-backed understanding of a surfaced case in under 3 minutes for top alerts

## 13. Success Metrics

### Product metrics

- precision of top-ranked alerts >= 80% during pilot evaluation
- analyst acceptance rate of surfaced priority alerts >= 60%
- false positive rate on high-severity alerts <= 15%
- UAE region classification accuracy >= 85% on reviewed UAE-tagged cases
- median time from surfaced alert to analyst understanding <= 3 minutes

### Commercial metrics

- at least 5 pilot-worthy alerts per week from curated ingestion
- at least 3 client-ready advisories generated per week in pilot scenarios
- measurable analyst time reduction against manual Reddit review baseline

## 14. MVP Acceptance Criteria

The MVP is acceptable only if:

- the default UAE queue surfaces credible, explainable alerts
- analysts can open a case and understand why it matters without manual thread hunting
- the system distinguishes high-confidence items from weak chatter
- UAE relevance is specific and defensible, not generic tagging
- analysts can generate internal and client-facing outputs from a case

## 15. Phased Implementation Backlog

### Phase 1: Intelligence Core

Goal:
Build the minimum end-to-end pipeline that turns Reddit content into explainable alert objects.

Backlog:

- initialize repository structure for ingestion, processing, API, and UI
- define schemas for sources, items, entities, cases, evidence, alerts, and score breakdowns
- create curated subreddit seed list with source tiers
- implement Reddit ingestion for posts and comments
- persist normalized Reddit items and thread relationships
- build baseline cyber relevance classifier
- build threat category classifier
- implement entity extraction pipeline
- implement case clustering and duplicate suppression
- implement confidence, severity, urgency, and novelty scoring
- expose alert feed API
- build analyst alert queue UI
- build case page UI with evidence and score rationale

Exit criteria:

- analyst can review real ingested cases from a working queue and case page

### Phase 2: UAE Intelligence Layer

Goal:
Make UAE specialization operational and visible in the core workflow.

Backlog:

- create UAE geography taxonomy
- create UAE sector taxonomy
- create UAE organization dictionary
- create UAE scam-pattern dictionary
- add bilingual Arabic-English signal detection
- implement regional relevance scoring
- add UAE queue as default workspace
- build UAE trends dashboard
- add UAE vs global comparison view

Exit criteria:

- UAE-relevant alerts can be filtered with high precision and defended with explicit rationale

### Phase 3: Analyst Workflow and Response

Goal:
Support analyst validation and output generation.

Backlog:

- add review states to case workflow
- add analyst notes
- add recommended next actions generation
- add internal escalation note generation
- add client advisory generation
- add evidence export
- add watchlists and subscriptions
- add saved searches

Exit criteria:

- analyst can validate a case and produce internal and client-facing outputs without leaving the product

### Phase 4: Executive and Pilot Readiness

Goal:
Package the product for demos, pilots, and funding.

Backlog:

- build executive summary view
- add validated high-confidence trend reporting
- add KPI dashboard
- define benchmark dataset and review workflow
- create demo scenarios based on representative cases
- document analyst time-saved measurement method

Exit criteria:

- investors and pilot users can understand product value within a short demo

## 16. Immediate Build Sequence

The next implementation steps after this PRD are:

1. create the repository and service structure for Phase 1
2. define the canonical data schemas and storage layer
3. implement curated Reddit ingestion and normalization
4. ship a thin alert queue plus case page on top of real data
5. add scoring and UAE relevance before broadening feature scope

## 17. Open Decisions To Resolve Before Coding Broadly

These decisions should be made before major implementation starts, but they do not block creation of the repository and schema foundations:

- backend language and framework
- primary datastore
- Reddit ingestion method and rate-limit strategy
- model strategy for classification and extraction
- auth approach for pilot users
- deployment target for MVP
