# Technical Architecture: AI Exam Intelligence System

Our platform utilizes a multi-layered processing pipeline to transform raw syllabus data into structured, pedagogically sound assessment instruments.

## 1. Neural Semantic Parser (NSP)
When a module is uploaded or entered, the NSP engine performs a high-dimensional vector analysis of the text. It tokenizes pedagogical concepts and maps them against a proprietary Bloom's Taxonomy knowledge graph. This ensures that the depth of the generated questions matches the complexity of the source material.

## 2. Proportional Weightage Balancer (PWB)
The PWB is a deterministic mathematical layer that handles the discrete allocation of marks. It uses a constraint-satisfaction algorithm to ensure that:
- Module weightage is respected within a ±0.5% tolerance.
- Question type distribution (MCQ/Short/Long) aligns with the global exam blueprint.
- Difficulty curves are normalized across the entire paper.

## 3. Generative Adversarial Refiner (GAR)
The core generation is handled by a fine-tuned transformer model. However, unlike standard generators, our GAR implementation uses an iterative refinement loop. It generates a candidate question pool and then "vets" them against a local deduplication hash-map to guarantee zero redundancy.

## 4. Vectorized Document Assembler (VDA)
The final output is processed by the VDA, which applies dynamic LaTeX-inspired styling rules. It handles orphans, widows, and mathematical notation rendering to produce a print-ready, high-fidelity PDF document that adheres to international examination standards.

## 5. Analytics & Feedback Loop
The dashboard provides a real-time telemetry view of your question bank's health, including concept coverage density and historical distribution metrics, allowing for data-driven curriculum adjustments.
