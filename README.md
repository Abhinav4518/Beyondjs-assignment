BeyondChats Internship Assignment

This repository contains my submission for the Full Stack Web Developer Intern position at BeyondChats. The project is a full-stack application that scrapes blog articles, enhances them using an LLM (OpenAI), and displays them via a React frontend.
Project Architecture

The system is built using the MERN stack logic (replacing Mongo with SQLite for simplicity) and consists of three main components:

    Backend (Node.js/Express): Handles API requests, manages the SQLite database, and performs the initial scraping of the BeyondChats blog.

    AI Worker (Node.js Script): A standalone script that fetches articles from the backend, searches Google for context, and uses GPT-3.5 to rewrite the content.

    Frontend (React): A responsive UI to view the original and AI-enhanced articles side-by-side.

Data Flow Diagram
Code snippet

graph TD
    User[User / Frontend] -->|View Articles| API[Express API]
    API -->|Read/Write| DB[(SQLite Database)]
    
    subgraph Phase 1: Scraping
    API -->|Scrapes| Blog[BeyondChats Blog]
    Blog -->|Raw HTML| API
    end
    
    subgraph Phase 2: AI Automation
    Worker[AI Worker Script] -->|Fetch Pending Articles| API
    Worker -->|Search Context| Google[Google Search]
    Worker -->|Rewrite Content| OpenAI[OpenAI API]
    Worker -->|Update Article| API
    end

Tech Stack

    Frontend: React.js, Axios

    Backend: Node.js, Express.js

    Database: SQLite (via Sequelize)

    Automation: Puppeteer (Scraping), OpenAI API (Content Generation)

Setup Instructions

Follow these steps to run the project locally on your machine.
Prerequisites

    Node.js (v16 or higher)

    npm