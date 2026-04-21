type PageHeaderProps = {
  title: string;
  description: string;
  action?: React.ReactNode;
};

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="space-y-2">
        <p className="text-sm uppercase tracking-[0.25em] text-slate-500">
          IP MANAGER
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950">
          {title}
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">{description}</p>
      </div>
      {action}
    </div>
  );
}
