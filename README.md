# Carpooly Web

**Live app: [carpooly.app](https://carpooly.app)** · Backend: [Carpooly-Backend](https://github.com/PickleDev1/Carpooly-Backend) (Go, PostgreSQL, Cloud Run)

![Carpooly home page](design/newhomepage.png)

CarPooly is a modern web application designed to help parents organize and manage school carpools efficiently. Built with Next.js 16 and Clerk for authentication, it provides a seamless experience for creating and joining carpool groups.

## Features

- **User Authentication**: Secure sign-in system powered by Clerk
- **Dashboard Interface**: Easy access to all carpool management features
- **Create Carpool**: Set up new carpool groups for school runs
- **Invite System**: Invite other parents to join your carpool network
- **Schedule Management**: Update and manage carpool schedules
- **Join Carpool**: Find and join existing carpool groups in your area

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Authentication**: Clerk
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **TypeScript**: For type safety

## Getting Started

Install the packages, set up the environment file below, then start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Environment Setup

Create a `.env.local` file:
```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_publishable_key
CLERK_SECRET_KEY=your_secret_key
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_maps_key
```

## Project Structure

```
carpooly-web/
├── src/
│   ├── app/
│   │   ├── page.tsx            # Home page
│   │   └── dashboard/
│   │       └── page.tsx        # Dashboard page
│   ├── components/
│   │   └── SignInRedirect.tsx  # Auth component
│   └── middleware.ts           # Auth middleware
├── public/
│   └── car-icon.png           # Site assets
└── README.md
```
