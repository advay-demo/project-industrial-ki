# Industrial KI 🚀

> **An AI-powered RAG Copilot and Knowledge Engine for Industrial Maintenance & Compliance.**

![Tech Stack](https://img.shields.io/badge/Tech_Stack-FastAPI_|_React_|_PostgreSQL_|_pgvector_|_Docker-blue?style=for-the-badge)

## 💡 The Problem
In industrial environments, operators and engineers waste countless hours digging through massive, complex Standard Operating Procedures (SOPs), maintenance logs, and compliance manuals to find specific protocols or troubleshoot machinery. 

## 🎯 Our Solution
**Industrial KI** is a next-generation intelligence platform that ingests your company's industrial documents and transforms them into an instant, highly accurate AI knowledge base. 

With our **Expert Copilot**, plant operators can ask natural language questions (e.g., *"What is the shutdown procedure for the Unit 2 compressor?"*) and receive instant, cited answers pulled directly from your manuals.

## ✨ Key Features
- **🧠 Expert AI Copilot:** A conversational interface that acts as a 24/7 senior engineer, capable of diagnosing maintenance issues and outlining compliance steps.
- **🔍 Semantic Vector Search:** Powered by `pgvector` and HuggingFace Sentence Transformers, the system truly *understands* the context of queries, rather than just matching keywords.
- **📚 Dynamic Knowledge Ingestion:** Seamlessly upload unstructured manuals and SOPs. The backend automatically chunks the text, generates embeddings, and indexes them in real-time.
- **🎨 Deep-Tech UI:** A stunning, hyper-modern, immersive glassmorphic interface designed to look and feel like next-generation software.

## 🛠️ How We Built It
- **Frontend:** React, Vite, TailwindCSS (featuring custom keyframe animations and extreme glassmorphism).
- **Backend:** Python, FastAPI, SQLAlchemy, HuggingFace (`all-MiniLM-L6-v2`).
- **Database:** PostgreSQL with the `pgvector` extension for high-performance similarity search.
- **Infrastructure:** Fully containerized using Docker & Docker Compose for guaranteed reproducibility.

## 🚀 Running Locally

Getting the platform up and running is incredibly simple thanks to Docker.

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop) installed and running.

### Quick Start
1. Clone the repository:
   ```bash
   git clone https://github.com/advay-demo/project-industrial-ki.git
   cd project-industrial-ki
   ```
2. Start the services:
   ```bash
   docker-compose up -d --build
   ```
3. Open your browser and navigate to:
   **[http://localhost](http://localhost)**

> **Note:** On the very first chat query or document upload, the backend will download the 80MB AI embedding model from HuggingFace. This may take 10-15 seconds. All subsequent queries will be instant!

## 🏆 Hackathon Submission
Built with ❤️ for the hackathon. 
