# System Walkthrough — FutureHire AI

We have implemented a complete, high-fidelity **FutureHire AI** Career Guidance and Job Recommendation web application containing a Java/Spring Boot API and a React.js client.

---

## 🛠 Delivered Changes

### 1. Spring Boot Backend API (`backend/`)
- **Configured Build**: Created `pom.xml` with dependencies for web, security, data-jpa, H2 database console, lombok, `jjwt` (JWT security), and `pdfbox` (for resume PDF text extraction).
- **Security & Authorization**: Installed stateless filters:
  - `CustomUserDetailsService` to fetch database user context.
  - `JwtTokenProvider` to encode and sign tokens with HS256.
  - `JwtAuthenticationFilter` to parse requests.
  - `SecurityConfig` to restrict endpoints, handle CORS, and bypass `/h2-console`.
- **Database Schema (JPA Entities)**:
  - `User` (candidate/recruiter credentials).
  - `Profile` (candidate manual background details).
  - `Job` (requirements, details).
  - `Application` (application status tracker).
  - `Resume` (text and AI feedback logs).
  - `InterviewResult` (mock scorecard scores).
- **Core Services**:
  - `PdfExtractionService`: Extends PDFBox parser to strip plain text from resume uploads.
  - `AiService`: Generates prompts targeting Google Gemini API for resume diagnostics, technical interview evaluation, and career coaching, with a fallback keyword matching engine when offline.
  - `JobService` & `ApplicationService`: Match engine that computes skill gap list comparisons and suggestions.
  - `MockInterviewService`: Orchestrates questions and aggregates score calculations.

### 2. React Frontend client (`frontend/`)
- **Index CSS Design System**: Full responsive UI system with dark backgrounds, glassmorphism overlays, emerald/indigo accents, spinner loaders, and chat bubble overlays.
- **Global Context Provider**: `AuthContext.jsx` handling register, login, logout, token headers, and loading screens.
- **Form Panels**:
  - `Login`: Credentials forms with customizable role radio selections.
  - `Dashboard`: Aggregates resume score gauges, application timelines, skills badges, and recommended matches.
  - `Profile`: Manual form settings for education, location expectations, and target salaries.
  - `ResumeUpload`: Drag-and-drop file uploader with circular loaders and parsed feedback checklists.
  - `JobRecommendations`: Match percentage badges, reasons checklists, skill gap details, course cards, and Apply triggers.
  - `CareerAssistant`: Interactive chatbot dialogue.
  - `MockInterview`: Multi-stage role wizard for interactive technical tests.
  - `RecruiterDashboard`: Recruiter board to post vacancies and update applicant state transitions.

### 3. Documentation & Launchers
- `start-all.ps1`: Automated PowerShell launcher.
- `README.md`: Workspace structural map and instructions.

---

## 🧪 Verification Results

### Backend Build Compilation
Executed: `.\mvnw.cmd clean compile`
Result: `BUILD SUCCESS` (Compiled all 31 backend Java sources).

### Frontend Vite Build Compile
Executed: `npm run build`
Result: `built in 536ms` (Zero Javascript syntax errors or missing import statements).

---

## 🚦 How to Run the App

1. Open a PowerShell command prompt in the project root: `c:\Users\DHANU\OneDrive\Desktop\futurehire ai`.
2. Run the script launcher:
   ```powershell
   .\start-all.ps1
   ```
3. The launcher will automatically boot both servers in separate shell windows, wait 5 seconds, and open `http://localhost:5173/` in your browser.
4. Try registering a **Job Seeker** or **Recruiter** to test the platform.
5. *(Optional)* Add a Gemini API key in `backend/src/main/resources/application.properties` (or environment variable `GEMINI_API_KEY`) to run with live AI integrations.
