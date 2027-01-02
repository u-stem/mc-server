import { Inter, JetBrains_Mono } from 'next/font/google';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  display: 'swap',
});

/** globals.css の書体が使う変数。自前の body を描く画面（layout と global-error）の body に付ける */
export const fontVariables = `${inter.variable} ${jetbrainsMono.variable}`;
