import { SidebarTrigger } from "@/components/ui/sidebar";

type PageHeaderProps = {
  title: string;
};

export function PageHeader({ title }: PageHeaderProps) {
  return (
    <div className="flex items-center gap-4 p-4 lg:p-6">
      <SidebarTrigger className="md:hidden" />
      <h1 className="text-2xl font-bold tracking-tight text-foreground/90">{title}</h1>
    </div>
  );
}
