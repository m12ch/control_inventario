This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3001](http://localhost:3001) with your browser to see the application.

## Backend API

The frontend reads its backend URL from `NEXT_PUBLIC_API_BASE` in `.env.local`.
The default value is `http://localhost:3000/api`. Change the host or port there
if the backend is running elsewhere, then restart the frontend development server.

Use `.env.example` as a template when setting up the project on another machine.
Do not put backend credentials or secrets in frontend environment files.

## Learn More

To learn more about Next.js, take a look at the following resources:

-   [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
-   [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
