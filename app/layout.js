import './globals.css';

export const metadata = {
  title: 'Ghost Shaolin Tracker',
  description: 'Personal discipline companion — sleep, deep work, gym, bug bounty.',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
