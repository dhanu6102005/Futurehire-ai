# FutureHire AI — Career Guidance and Job Recommendation System

FutureHire AI is an intelligent, full-stack application built using Java, Spring Boot, React, and Gemini AI. It acts as a personal career assistant for job seekers and an AI-driven recruitment manager for employers.

---

## 🚀 Key Features

### 👤 For Job Seekers
1. **Interactive Dashboard**: Track resume health, job application lifecycles, and mock interview statistics at a glance.
2. **AI Resume Feedback & Parsing**: Upload resumes (PDF). The system extracts skills, education, and projects, checks resume formatting, and scores the resume (0–100) with detailed optimization suggestions.
3. **Smart Job Matches**: Evaluates candidate skills against recruiter postings to calculate compatibility percentages, highlight skill gaps (missing topics), and suggest specific tutorials/courses.
4. **AI Career Coach Chatbot**: Seek professional advice on resume construction, coding interview prep, and regional developer hiring insights.
5. **Interactive Mock Interviews**: Technical questionnaires generated dynamically for selected roles (Java, React, Data Science). The AI evaluates your responses and rates them with corrections and target explanations.

### 💼 For Recruiters
1. **Recruiter Panel**: Create, publish, and delete job openings with specific skills prerequisites.
2. **AI Candidate Profiling**: Review lists of job applicants sorted by calculated AI match compatibility. Inspect dossiers detailing candidate email contacts, expectations, and experience.
3. **Application Lifecycle Management**: Update applicant progression states from "Applied" to "Shortlisted", "Selected" (Hired), or "Rejected".

---

## 🛠 Technology Stack

### Backend
- **Core**: Java 17, Spring Boot 3.3.1 (Spring Web, Spring Security)
- **Database**: H2 (In-memory file database for instant local runs) or MySQL (configurable template provided)
- **Authentication**: JWT (JSON Web Tokens) stateless security
- **Resume Extraction**: Apache PDFBox
- **AI Integrations**: Google Gemini API client (with a fallback rule-based mock engine)

### Frontend
- **Core**: React.js (built on Vite)
- **Routing**: React Router Dom
- **Icons**: Lucide React
- **Styling**: Premium Vanilla CSS (Slate dark theme, glassmorphic panels, glowing gauges, hover indicators, and fade animations)

---

## 📂 Project Directory Structure

```text
futurehire-ai/
│
├── start-all.ps1               # PowerShell startup script launcher
├── README.md                   # Project documentation
│
├── backend/                    # Spring Boot Application
│   ├── pom.xml                 # Maven build configuration
│   ├── src/main/java/          # Java sources
│   │   └── com/futurehire/api/
│   │       ├── ApiApplication.java   # Spring Boot bootstrapper
│   │       ├── config/               # Security and JWT configurations
│   │       ├── controller/           # REST Endpoints (Auth, Profile, Jobs, AI, Applications)
│   │       ├── model/                # JPA Database Entities
│   │       ├── repository/           # Spring Data JPA Repository interfaces
│   │       └── service/              # Core business logic (PDF parser, AI client, match engine)
│   └── src/main/resources/
│       └── application.properties    # DB properties, JWT keys, and Gemini variables
│
└── frontend/                   # Vite + React Client
    ├── package.json            # Node scripts and dependencies
    ├── src/
    │   ├── main.jsx            # React root bootstrapper
    │   ├── App.jsx             # Core router and sidebar menus
    │   ├── index.css           # Premium CSS Design System styling sheet
    │   ├── context/
    │   │   └── AuthContext.jsx # Global auth session and fetch state provider
    │   └── pages/              # Interface panels (Login, Dashboard, Mock Interview, Chat, Recruiter)
    └── vite.config.js          # Vite developer configuration
```

---

## ⚙️ Running Locally

### Option A: Automatic Startup (Recommended)
We have provided a PowerShell script launcher to start both servers together:
1. Open PowerShell in the workspace root.
2. Run the script:
   ```powershell
   .\start-all.ps1
   ```
This will start the Spring Boot API, compile dependencies, start the React dev web server, and open `http://localhost:5173/` in your browser.

### Option B: Manual Startup

#### 1. Run the Spring Boot Backend
1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Run the Maven wrapper:
   ```bash
   .\mvnw.cmd spring-boot:run
   ```
The backend server runs on `http://localhost:8080`.

#### 2. Run the React Frontend
1. Navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Run the dev server:
   ```bash
   npm run dev
   ```
The frontend application will be hosted on `http://localhost:5173`.

---

## 🔑 AI Configurations & API Keys

The application supports **Google Gemini 1.5 Flash** for resume diagnostics, chatbot replies, and mock interviews. 

To activate the real AI, retrieve an API key from Google AI Studio and configure it:
- Set it as an environment variable `GEMINI_API_KEY`:
  ```bash
  $env:GEMINI_API_KEY="your_api_key_here"
  ```
- Or set it directly inside `backend/src/main/resources/application.properties`:
  ```properties
  gemini.api.key=your_api_key_here
  ```

*Note: If no API key is specified, the application automatically triggers its built-in, local rule-based mock engine. All features (resume parsing, chatbot advice, mock scoring) remain fully functional offline or without a key.*

---

## 🗄️ Database Configurations

By default, the application runs on a local **H2 database** located at `./backend/data/futurehiredb`.
- To view the database tables, navigate to `http://localhost:8080/h2-console`.
- JDBC URL: `jdbc:h2:file:./data/futurehiredb`
- Username: `sa`
- Password: (leave empty)

### Switch to MySQL Database
To use a local MySQL instance:
1. Open `backend/src/main/resources/application.properties`.
2. Uncomment the MySQL block and configure your password:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/futurehire?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
   spring.datasource.driverClassName=com.mysql.cj.jdbc.Driver
   spring.datasource.username=root
   spring.datasource.password=your_mysql_password
   spring.jpa.database-platform=org.hibernate.dialect.MySQLDialect
   ```
3. Comment out the active H2 configuration blocks.
4. Restart the backend. Spring Boot will automatically verify tables and load JPA configurations.
