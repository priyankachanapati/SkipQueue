import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Queueless India - Skip the Queue, Save Your Time',
  description: 'Check real-time crowd levels at government offices across India. From RTOs to Aadhaar centers, know before you go.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}