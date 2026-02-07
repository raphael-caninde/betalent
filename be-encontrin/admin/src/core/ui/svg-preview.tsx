interface SvgPreviewProps {
  svgString: string;
  className?: string;
}

export function SvgPreview({ svgString, className }: SvgPreviewProps) {
  if (!svgString?.includes('<svg')) return null;

  return (
    <div
      className={className}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: <explanation>
      dangerouslySetInnerHTML={{ __html: svgString }}
    />
  );
}
