# Hackathon requirements (AWS desde Cero, by Código Facilito)

Source: Reglamento de Participación, last updated 13 Dec 2026. Read the official document for the final rules.

Note: the official rules do not require Kiro. It is used to organize the work and generate specs and code.

## Decisions

- Team: solo.
- AI: Amazon Bedrock, paid with the AWS credits (USD 100 at signup; the "Explore AWS" activities add USD 20 each, 7 activities). The user can pick the model. A daily query limit protects the credits, and a cheap model takes over past the limit.
- Hosting: AWS Amplify for frontend and backend.
- Database: PostgreSQL on Amazon RDS (relational data, Drizzle).
- Kiro: no public model API was found for app runtime. Kiro is used for the specs and code, not for the app's AI calls.
- The mockup and steering were created on 13 Dec 2026, inside the official period.

## Deadlines (Mexico time, UTC-6)

- Hackathon start: 11 Dec 2026, 17:00.
- Submission deadline: 14 Dec 2026, 23:59. The submission form opens on 14 Dec; check the window in Discord.
- Winners announced: 17 Dec 2026 (live on Código Facilito's YouTube channel).

## Eligibility

- Every team member is registered on the official form, has an active codigofacilito.com account, and has joined the official Discord server.
- Team size: 1 to 4 people.
- Each person may be part of only one submitted project.
- Only members who actually contributed to the project appear in the final registration.
- No project copies or substantially equivalent versions submitted by other teams.

## Mandatory

- **Use AWS services.** At least one. Recommended for the score: several, such as Amazon Bedrock, AWS Lambda, Amazon RDS, Amazon S3, AWS Amplify.
- **Original work of the team, developed during the official period (11 to 14 Dec 2026).** Work done before 11 Dec is a risk: confirm with the organizers (ayuda@codigofacilito.com) before submitting.
- **Public GitHub repository with the code and a README.**
- **Live demo URL.** A working web page.
- **Presentation video, maximum 5 minutes.** Must show the goals, the main components and a working demo. Exceeding 5 minutes disqualifies the project. One video per team.
- **Explanation of how AWS services are used** (in the README and the video).
- No offensive, illegal or discriminatory content. No third-party intellectual property violations.

## Judging criteria

| Criterion | Weight | What it means for us |
|---|---|---|
| Technological impact | 25% | Solves a real problem: API contract standardization and auditing for developers and teams |
| Innovation | 25% | Technical advantage over existing options. Diagrams are welcome but optional |
| Use of AWS services | 35% | Visible in the architecture and the tools used |
| Working software and deliverables | 15% | Live demo, public repository, video, README |

Challenge: **Reto 5: Productividad laboral** (a tool that automates repeated work for developers, teams or students).

## Open decisions (to record before the specs)

- AI provider: Amazon Bedrock is the option that also satisfies the AWS requirement. A free external model would not count as AWS.
- Hosting: frontend and backend on AWS. The simplest demo path is preferred.
- Database: PostgreSQL on Amazon RDS (matches the stack) or another AWS database.
- Team: who is on the team and who contributed to what.

## Practical checklist

- [ ] Registration and Discord done by every member.
- [ ] Repository public on GitHub, with README (problem, solution, architecture, AWS services used, how to run).
- [ ] Demo deployed and reachable from a public URL.
- [ ] Video recorded, under 5 minutes, one per team.
- [ ] Explanation of AWS use written in the README and shown in the video.
- [ ] Commits by each member reflect their real contribution.
- [ ] Submitted through the official form before 14 Dec, 23:59 (Mexico).
