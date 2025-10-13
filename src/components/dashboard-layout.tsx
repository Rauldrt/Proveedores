'use client';
import type { ReactNode } from 'react';
import { AppSidebar } from '@/components/sidebar';
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { ScrollArea } from '@/components/ui/scroll-area';

export function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <div className="min-h-screen">
        <Sidebar collapsible="icon">
            <AppSidebar />
        </Sidebar>
        <SidebarInset className="flex flex-col">
            <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-6 lg:hidden">
                <SidebarTrigger />
                <h1 className="text-xl font-semibold tracking-tight font-headline">
                    Gestor Ágil de Suministros
                </h1>
            </header>
             <ScrollArea className="flex-grow">
                <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
             </ScrollArea>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
