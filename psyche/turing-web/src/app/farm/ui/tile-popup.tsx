interface TilePopupProps {
  title: string;
  description: string;
}

export function TilePopup({ title, description }: TilePopupProps) {
  return (
    <div className="flex min-h-full min-w-full flex-col gap-2 text-neutral-950">
      <h3 className="font-semibold text-lg">{title}</h3>
      <p className="text-base">{description}</p>
    </div>
  );
}
