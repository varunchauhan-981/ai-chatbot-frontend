# Multi-Bot AI Studio — Domain-Specialized AI Chat Platform

A full-stack MERN AI chatbot application featuring **6 domain-specialized AI assistants** powered by **Google Gemini 3.5 Flash Lite**, real-time **Server-Sent Events (SSE)** token streaming, persistent MongoDB chat history, strict domain guardrails, and user profile management.

- **Live Frontend (Vercel):** `https://ochre-five.vercel.app`
- **Live Backend API (Render):** `https://ai-chatbot-backend-uteq.onrender.com`
- **GitHub Profile:** [varunchauhan-981](https://github.com/varunchauhan-981)

---

## 1. Introduction of Yourself and Project

**Developer:** Varun Singh Chauhan  
**Project Overview:**  
General-purpose AI chatbots often mix contexts across unrelated topics, making focused guidance harder. **Multi-Bot AI Studio** solves this by providing six dedicated AI specialists—each bound by strict system-level domain guardrails so users get accurate, relevant answers within their chosen domain.

---

## 2. Tech Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, Lucide React, React Markdown |
| **Backend** | Node.js, Express.js, Server-Sent Events (SSE) |
| **Database** | MongoDB Atlas, Mongoose |
| **AI Integration** | Google GenAI SDK (`@google/genai`) — `gemini-3.5-flash-lite` |
| **Authentication & Security** | JSON Web Tokens (JWT), `bcryptjs`, CORS, Input Validation |
| **Deployment** | Vercel (Frontend), Render (Backend) |

---

## 3. Reason for Choosing the Tech Stack

- **React + Vite + Tailwind CSS:** Provides fast development feedback, quick production builds, and a responsive dark-mode UI across desktop and mobile devices.
- **Node.js + Express.js:** Offers a lightweight, non-blocking backend suited for REST APIs and real-time Server-Sent Events (SSE) streaming.
- **MongoDB Atlas + Mongoose:** Enables flexible document storage for users, pinned conversations, and ordered message histories.
- **Gemini 3.5 Flash Lite (`@google/genai`):** Delivers low-latency token streaming and strong adherence to domain `systemInstruction` guardrails.
- **JWT + bcryptjs:** Keeps authentication stateless and protects user passwords with hashing.

---

## 4. Uses of the Project

1. **Personal Finance:** Helps users plan monthly budgets, emergency funds, SIPs, and basic insurance/tax concepts.
2. **Career Counselling:** Assists learners and job seekers with resume structure, skill roadmaps, and interview preparation.
3. **Fitness Counselling:** Guides users on workout splits, stamina, and balanced daily nutrition.
4. **Tech & Coding:** Helps developers understand APIs, authentication, databases, and debugging concepts.
5. **Legal & Rights:** Shares general awareness on consumer rights, agreements, and digital safety.
6. **Study & Exam Prep:** Supports structured study schedules, active recall, and revision strategies.

---

## 5. Features Explanation

- **6 Specialized Bots:** Financial Bot, Career Counselling, Fitness Counselling, Tech & Coding Bot, Legal & Rights Bot, and Study & Exam Prep—each with domain-specific starter prompts.
- **Strict Domain Guardrails:** Prevents out-of-scope answers, suggests the relevant specialist bot, and avoids repetitive greetings.
- **Real-Time SSE Streaming:** Streams responses word-by-word with a one-click Copy button on assistant messages.
- **Chat Sidebar Controls:** Create new chats, pin/unpin important conversations, and delete old threads stored in MongoDB.
- **Auth Validation & Password Toggle:** Name field accepts letters and spaces only, email checks valid email formatting, and both Login and Sign Up include a password hide/show toggle.
- **User Dashboard:** Lets users update their display name (letters and spaces only) and change their password after verifying the current password.

---

## 6. Local Setup

### Backend (`ai-chatbot-backend`)
```bash
git clone [https://github.com/varunchauhan-981/ai-chatbot-backend.git](https://github.com/varunchauhan-981/ai-chatbot-backend.git)
cd ai-chatbot-backend
npm install