# PeopleAssist

An AI-powered employee HR policy assistant for
Meridian Capital, a fictional financial services organisation.

## Business problem

Employees depend on HR teams to answer repetitive policy
and onboarding questions.

PeopleAssist enables self-service access to corporate
policy information through a governed AI application.

## Architecture

- Next.js: application and server-side API
- Vercel Fluid Compute: application hosting
- Vercel AI SDK: tool calling and streaming
- Vercel AI Gateway: model access and usage visibility
- Supabase: demonstration employee authentication
- Corporate API on Render: authoritative HR policies

## Models

- Primary: google/gemini-2.5-flash-lite
- Alternative: amazon/nova-micro

One configured model is used per question.

## Local development

Install dependencies:

    npm ci

Configure the variables listed in .env.example.

Start the application:

    npm run dev -- --hostname 127.0.0.1 --port 3002

## Deployment

Vercel project: forgeiq-peopleassist

Root directory: apps/peopleassist

Production branch: pivot/peopleassist

Production AI Gateway authentication is configured
to use Vercel OIDC rather than a static Gateway API key.

## Security and limitations

- Authorized employee sessions required.
- HR API credentials remain server-side.
- Corporate policy evidence is validated before inference.
- Synthetic demonstration data only.
- AI responses require accuracy evaluation.
- Enterprise SSO is a proposed production capability.
- Preview and production currently share demo backend services.
