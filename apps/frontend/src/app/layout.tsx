import './global.css';
import Header from './shared/widges/header';

export const metadata = {
  title: 'Welcome to Dreircle',
  description: '',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Header />
        {children}
      </body>
    </html>
  );
}
