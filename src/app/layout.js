import './globals.css';

export const metadata = {
  title: 'DareXAI — AI Business Operations Platform',
  description: 'Intelligent AI-powered business assistant with CRM intelligence, workflow automation, and unified communications.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#08080f" />
      </head>
      <body>
        <div className="bg-mesh" aria-hidden="true"></div>
        {children}
      </body>
    </html>
  );
}
