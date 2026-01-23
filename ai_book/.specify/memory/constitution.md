<!--
---
Sync Impact Report
---
- Version change: 1.1.1 → 1.2.0
- Rationale: Minor revision to add specific project requirements regarding chatbot functionality, feature tiers, deployment, and content scope, as requested.
- Added Sections:
  - RAG Chatbot Requirements
  - Feature Tiers
  - Deployment Mandates
  - Minimum Viable Content
- Templates requiring updates:
  - None
-->
# AI Textbook: Physical AI & Humanoid Robotics Constitution

## Core Principles

### I. Specification-Driven AI Development
All content and software must be developed using a specification-driven methodology, explicitly utilizing Spec-Kit Plus. AI development tools, such as Claude Code, are mandated to assist in the creation process, ensuring a structured and AI-augmented workflow.

### II. Integrated User Experience
The project is a unified book and interactive chatbot. The Retrieval-Augmented Generation (RAG) chatbot is a core, inseparable component of the textbook, designed to provide a seamless and context-aware learning experience for the user.

### III. Openness and Public Deployment
The final textbook and its accompanying resources must be built for open access. The primary deliverable must be deployed to GitHub Pages to ensure it is publicly available and easily accessible to a wide audience.

### IV. Modular and Reusable Intelligence
The project must prioritize the creation of modular and reusable components. This includes developing sub-agents and agent skills that can be repurposed, encouraging a library-first approach to building intelligence.

### V. User-Centric Personalization and Accessibility
The system must be designed with user needs at the forefront. This includes implementing features for content personalization based on user background and providing accessibility features, with a specific requirement for on-demand translation to Urdu.

## Project Structure

The project MUST adhere to the following high-level directory structure to ensure consistency and separation of concerns:

```
/
├── docusaurus-book/       # Root for the Docusaurus-based textbook
│   ├── docs/              # Markdown files for book chapters
│   ├── src/               # React components, pages, and custom code
│   │   └── components/
│   │       └── RagChatbot/  # Embedded RAG chatbot components
│   └── docusaurus.config.js # Docusaurus configuration
│
├── backend/               # FastAPI application for the RAG chatbot
│   ├── app/
│   └── main.py
│
├── specs/                 # Feature specifications from Spec-Kit Plus
│   └── 1-some-feature/
│       └── spec.md
│
└── .specify/              # Spec-Kit Plus internal files
```

## Core Technology Stack

The project MUST exclusively use the following technologies. No substitutions are permitted without a formal amendment to this constitution.

- **Book Framework**: Docusaurus
- **Specification & AI-Dev**: Spec-Kit Plus, Claude Code
- **RAG Chatbot Backend**: FastAPI (Python)
- **Chatbot SDK**: OpenAI Agents/ChatKit SDKs
- **Database**: Neon Serverless Postgres
- **Vector Store**: Qdrant Cloud (Free Tier)
- **Authentication**: `https://www.better-auth.com/` for Signup and Signin flows.
- **Deployment**: GitHub Pages for the Docusaurus book.
- **Robotics Simulation**:
    - **Middleware**: ROS 2
    - **Physics Simulation**: Gazebo
    - **AI & Perception**: NVIDIA Isaac™ (Isaac Sim, Isaac ROS)

## RAG Chatbot Requirements

The integrated RAG chatbot must satisfy the following functional requirements:
- **General Q&A**: The chatbot MUST be able to answer user questions about the book's content from the entire document corpus.
- **Text-Selection Q&A**: The chatbot MUST be able to answer questions based *only* on a specific snippet of text selected by the user within a chapter.
- **Vector Search**: The retrieval mechanism MUST use Qdrant Cloud for vector search and storage.

## Feature Tiers

The project deliverables are tiered to define baseline success and bonus objectives. Points are illustrative of priority and complexity.

- **Core Deliverable (100 Points)**:
    - An AI-native textbook created with Docusaurus.
    - An integrated RAG chatbot.
    - Successful deployment of the book to GitHub Pages.

- **Bonus Tier A (50 Points)**:
    - **Reusable Intelligence**: Create and use reusable sub-agents and agent skills within the development process.

- **Bonus Tier B (50 Points)**:
    - **Authentication & Profiling**: Implement user signup and signin using `better-auth.com`. The system must ask users about their software and hardware background during signup to build a user profile.

- **Bonus Tier C (50 Points)**:
    - **Content Personalization**: Logged-in users must be able to personalize chapter content based on their profile by pressing a button.

- **Bonus Tier D (50 Points)**:
    - **Translation**: Logged-in users must be able to translate chapter content into Urdu by pressing a button.

## Deployment Mandates

The project has distinct deployment targets for its components:
- **Frontend (Docusaurus Book)**: The final build of the textbook MUST be deployed and publicly accessible via GitHub Pages.
- **Backend (FastAPI Service)**: The RAG chatbot's backend service MUST be deployed to a publicly accessible hosting platform to serve the frontend application.

## Minimum Viable Content

The textbook must cover the following curriculum outline to be considered complete.

- **Duration**: 13 Weeks.
- **Modules**:
    1.  **The Robotic Nervous System (ROS 2)**
    2.  **The Digital Twin (Gazebo & Unity)**
    3.  **The AI-Robot Brain (NVIDIA Isaac™)**
    4.  **Vision-Language-Action (VLA)**
- **Learning Objectives**: Each chapter or module must have clearly stated learning objectives.
- **Examples**: The content must be supported by practical examples and code snippets where applicable.

## Target Environment

All software developed MUST be designed, tested, and optimized to run on one of the following constitutionally-approved target environments.

### Option A: On-Premise Lab (High-CapEx)
- **Development/Simulation Workstation**:
    - **OS**: Ubuntu 22.04 LTS (Mandatory for native ROS 2 support).
    - **GPU**: NVIDIA RTX series with at least 12GB VRAM (e.g., RTX 4070 Ti or higher). Development must account for RTX-specific features.
- **Physical/Edge Deployment**:
    - **Hardware**: NVIDIA Jetson Orin Nano/NX. Code must be deployable and performant on this hardware.
    - **Sensors**: Software must support inputs from Intel RealSense series cameras (e.g., D435i).

### Option B: Cloud-Native Lab (High-OpEx)
- **Cloud Workstation**:
    - **Provider**: AWS or Azure.
    - **Instance Type**: A GPU-enabled instance with capabilities equivalent to the on-premise requirement (e.g., AWS g5 series).
    - **Software**: The environment must be configured with NVIDIA Isaac Sim on Omniverse Cloud or equivalent.
- **Local Bridge Hardware**: A local "Physical AI" Edge Kit (NVIDIA Jetson + Sensors) is still required for physical deployment and testing phases to avoid cloud latency issues with real hardware.

## Development Workflow

All development must follow a structured workflow:
1.  **Specification**: Define features and content structure using Spec-Kit Plus.
2.  **Implementation**: Develop using the mandated technology stack and project structure.
3.  **Testing**: All new functionality must be tested against the target environment.
4.  **Deployment**: Regularly deploy updates to GitHub Pages to maintain a current public version.

## Governance

This constitution is the single source of truth for project principles and standards. All development, reviews, and decisions must align with it. Amendments require team consensus, updated documentation, and a clear migration plan for any affected components.

**Version**: 1.2.0 | **Ratified**: 2026-01-11 | **Last Amended**: 2026-01-11