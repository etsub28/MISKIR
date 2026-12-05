# Miskir (ምስክር)

### Every voice deserves to be heard.

Miskir is an Ethiopia-focused digital safety and support platform designed to help women document technology-facilitated abuse, organize evidence, prepare incident reports, and discover appropriate support services.

> **Project:** BRUH-ENAT Women's Tech Innovation Hackathon 2026  
> **Focus:** Protecting Women Online  
> **Project Stage:** Hackathon MVP / Active Development

---

## Table of Contents

- [About Miskir](#about-miskir)
- [The Problem](#the-problem)
- [Our Approach](#our-approach)
- [Core Features](#core-features)
- [User Journey](#user-journey)
- [Privacy and Safety Principles](#privacy-and-safety-principles)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [Development Status](#development-status)
- [Limitations and Responsible Use](#limitations-and-responsible-use)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Acknowledgements](#acknowledgements)

---

## About Miskir

The name **Miskir (ምስክር)** means *Witness*.

Online harassment, cyberstalking, blackmail, impersonation, threats, doxxing, and non-consensual sharing of intimate images can affect women's safety, privacy, and dignity.

However, documenting these incidents and finding appropriate support can be difficult. Survivors may not know what information to preserve, where to seek help, or how to prepare a report without exposing themselves to additional risks.

Miskir aims to provide a respectful digital space where users can document incidents at their own pace, organize relevant information, prepare reports, and explore support options.

**Users remain in control of what they choose to retain or share.**

## The Problem

People experiencing technology-facilitated abuse may face several barriers:

- Uncertainty about what information or evidence may be useful to preserve.
- Difficulty organizing screenshots, links, dates, and incident descriptions.
- Limited awareness of available support and referral options.
- Concern that documenting or reporting an incident could expose them to further harm.
- Complicated reporting processes and uncertainty about what happens after a report is prepared.

Miskir is designed to reduce some of these barriers through a guided, user-controlled workflow.

## Our Approach

Miskir combines an editorial-style public information experience with a private incident-documentation workspace.

The public website provides educational information about online safety, digital rights, and available support.

The private workspace helps users document incidents, organize evidence, prepare reports, and find relevant support options.

Miskir is a support and documentation tool. It is not an emergency response service, law-enforcement agency, or substitute for professional legal or psychosocial support.

---

## Core Features

The following describes the intended product capabilities. Individual features should only be considered implemented when available and tested in the running application.

### 1. Digital Newspaper-Style Homepage

- Editorial-inspired public homepage.
- Educational content about online abuse and digital safety.
- Resources explaining digital rights and evidence preservation.
- Access to support information.
- Navigation to the private account experience.

### 2. User Accounts and Private Workspace

- User registration and authentication.
- Private dashboard for managing incidents.
- Access to saved incident records and prepared reports.
- Account and privacy settings.

### 3. Guided Incident Documentation

Users can document different forms of technology-facilitated abuse, including:

- Online harassment.
- Threats and intimidation.
- Cyberstalking.
- Blackmail and extortion.
- Threats involving intimate images.
- Non-consensual sharing of intimate images.
- Impersonation and fake accounts.
- Doxxing and exposure of personal information.
- Other technology-facilitated abuse.

The guided workflow allows users to provide information at their own pace and save incomplete reports.

### 4. Evidence Organization

The planned evidence workflow supports:

- Screenshots and images.
- Documents.
- Relevant URLs.
- Written notes.

Users should be able to organize evidence by incident, review it, and choose what to include in a report.

Where redaction is available, it should create a separate redacted copy and preserve the original unless the user explicitly chooses otherwise.

Blur should not be presented as secure redaction.

Sensitive evidence must not be uploaded to public or inadequately protected storage.

### 5. Report Preparation

- Generate structured incident reports.
- Review and edit information before export.
- Include relevant evidence references.
- Export reports for personal records or user-controlled hand-off.
- Allow users to decide what information to share.

Preparing a report does not automatically submit it to an authority.

### 6. Support Directory

A directory intended to help users discover:

- Women's support organizations.
- Gender-based violence services.
- Legal assistance.
- Psychosocial support.
- Medical support.
- Relevant authorities and referral channels.

Contact details must be verified against reliable, current sources before being presented as active.

---

## User Journey

The intended MVP journey:

1. A visitor opens the Miskir public homepage.
2. The visitor accesses the account experience.
3. The user registers or signs in.
4. The user enters their private dashboard.
5. The user creates an incident record.
6. The user describes what happened in their own words.
7. The user adds relevant information or evidence using the implemented safe handling method.
8. The user reviews and prepares a structured report.
9. The user explores the support directory.
10. The user decides whether, what, and with whom to share information.

**Sharing must never happen automatically.**

---

## Privacy and Safety Principles

Miskir is designed around the following principles:

### User Control

Users decide what to document, retain, export, and share.

### Data Minimization

Collect only information needed for the service. Avoid requiring legal names or other identifying details unless genuinely necessary.

### Transparency

Explain what information is collected, where it is stored, who can access it, and how deletion works.

### Secure Handling

Apply appropriate authentication, authorization, transport security, storage controls, and access restrictions.

Sensitive evidence requires a separately reviewed storage and encryption design.

### No Automatic Disclosure

Never automatically send incident details or evidence to organizations, authorities, or other people.

### Do No Harm

Avoid features or messages that could expose survivors to additional risks.

### Human Control

Do not use automated classification to decide whether an incident is genuine or whether a person deserves support.

### Important Privacy Limitations

Miskir cannot guarantee invisible use or zero digital traces.

Private browsing may reduce some browser history, but it does not erase downloads, screenshots, network records, server logs, device monitoring, or other traces.

A website cannot force a browser into private mode.

A SHA-256 hash can help detect changes to the exact bytes of a file. It does not prove who created a file, when an event occurred, whether content is true, or whether evidence is legally admissible.

---

## Technology Stack

The intended technical architecture may use:

| Layer | Technology |
|---|---|
| Frontend | Next.js |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Backend API | Python / FastAPI |
| Database | PostgreSQL |
| Version Control | Git and GitHub |
| Deployment | Web hosting platform |
| Evidence Storage | Private storage with reviewed access controls |

Update this section to reflect the actual technologies and services integrated into the deployed application.

Miskir is a responsive website MVP, not a native mobile application or required PWA.

## Architecture

The planned high-level architecture:

| Component | Status |
|---|---|
| Authentication | Implementation and testing required |
| Incident documentation | Implementation and testing required |
| Evidence handling | Security implementation and testing required |
| Image redaction | Implementation and export verification required |
| Report generation | Implementation and testing required |
| Support directory | Contact verification required |
| Direct authority integration | Future scope; requires formal cooperation |

Do not mark a feature complete based only on a design mockup or placeholder interface.

---

## Getting Started

The following is a general setup outline. Update the commands to match the actual project structure and package manager.

### Prerequisites

- Git
- Node.js and npm
- Python (if using FastAPI)
- PostgreSQL
- A code editor such as Visual Studio Code

### Installation

1. Clone the repository:

   ```bash
   git clone <YOUR_REPOSITORY_URL>
   ```

2. Navigate into the project directory:

   ```bash
   cd miskir
   ```

3. Install frontend dependencies:

   ```bash
   npm install
   ```

4. Configure the environment variables.

5. Start the development server using the appropriate project command.

   ```bash
   npm run dev
   ```

**Note:** Backend installation, database setup, and migration commands should be added once the actual backend structure is finalized.

## Environment Variables

Create a `.env` file in the appropriate project directory.

Example variables may include:

```env
DATABASE_URL=
JWT_SECRET=
NEXT_PUBLIC_API_URL=
```

The exact variables depend on the implemented architecture.

**Security reminders:**

- Never commit `.env` files.
- Never expose private API keys or database credentials.
- Keep secrets in environment variables or an appropriate secrets manager.
- Only expose variables prefixed with `NEXT_PUBLIC_` when they are safe for browser access.

## Project Structure

The following is an illustrative structure. Update it to match the actual repository.

```text
miskir/
├── frontend/
│   ├── app/
│   ├── components/
│   ├── public/
│   ├── styles/
│   └── package.json
│
├── backend/
│   ├── app/
│   ├── routes/
│   ├── models/
│   ├── services/
│   └── requirements.txt
│
├── README.md
└── .gitignore
```

---

## Development Status

Miskir is being developed as a hackathon MVP.

The project is intended to prioritize:

- A clear and accessible public information experience.
- A private incident-documentation workflow.
- User-controlled evidence organization.
- Structured report preparation.
- A useful and responsibly maintained support directory.
- Privacy and security considerations throughout development.

Features should be described as completed only after implementation and testing.

## Limitations and Responsible Use

- Miskir is not an emergency response service.
- Miskir does not guarantee that a report will be accepted or acted upon by an authority.
- A generated report is not proof that an incident has been independently verified.
- Miskir does not guarantee anonymity, invisible browsing, or removal of every digital trace.
- Support contact details can change and must be verified before use.
- Legal requirements and safeguarding practices require qualified local review before public deployment.
- Do not solicit, upload, or redistribute intimate images involving minors. Any handling of cases involving minors requires appropriate safeguarding and legal guidance.

---

## Roadmap

### MVP Priorities

- [ ] Complete the public newspaper-style homepage.
- [ ] Complete the responsive private dashboard.
- [ ] Implement and test authentication.
- [ ] Implement incident creation and draft management.
- [ ] Implement safe evidence handling.
- [ ] Implement report review and PDF export.
- [ ] Build a support directory with verified listings.
- [ ] Review privacy, access controls, and security.
- [ ] Test the complete user journey on desktop and mobile.

### Future Improvements

- Additional language support, including Amharic.
- More accessible and low-bandwidth experiences.
- Improved user-controlled evidence organization.
- Verified referral partnerships.
- Formal integrations with relevant organizations, only where authorized and technically supported.

---

## Contributing

Contributions, feedback, and thoughtful review are welcome.

Before contributing:

1. Review the existing project structure.
2. Open an issue or discuss substantial changes with the team.
3. Keep changes focused and testable.
4. Never include real survivor information or sensitive evidence in test fixtures, screenshots, issues, or commits.
5. Do not commit secrets or personal data.
6. Document security-sensitive changes clearly.

## Acknowledgements

Developed for the **BRUH-ENAT Women's Tech Innovation Hackathon 2026**.

Miskir is built around a simple principle:

> Every woman deserves to be heard, supported, and in control of her own story.

---

**Miskir (ምስክር) — Every voice deserves to be heard.**
