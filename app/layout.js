'use client';

import './globals.css';
import { AuthProvider } from './contexts/AuthContext';
import { ConvexProvider, ConvexReactClient } from "convex/react";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL);

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <title>PT Master AI - Intelligent Fitness Consultation</title>
        <meta name="description" content="Dynamic multi-agent AI system for personalized fitness coaching" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>💪</text></svg>" />
      </head>
      <body className="bg-dark text-white min-h-screen">
        <ConvexProvider client={convex}>
          <AuthProvider>
            {children}
          </AuthProvider>
        </ConvexProvider>
      </body>
    </html>
  );
}
