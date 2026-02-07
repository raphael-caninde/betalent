export {};

declare global {
  interface WindComponent {
    className?: string;
    children?: React.ReactNode;
  }
}
