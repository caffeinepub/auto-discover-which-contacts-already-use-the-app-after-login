interface EmptyStateProps {
  imagePath: string;
  title: string;
  description: string;
}

export default function EmptyState({ imagePath, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center">
      <img
        src={imagePath}
        alt={title}
        className="w-64 h-auto mb-6 opacity-80"
      />
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground max-w-sm">{description}</p>
    </div>
  );
}
