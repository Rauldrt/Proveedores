'use client';
import type { ReactNode } from 'react';
import { AppSidebar } from '@/components/sidebar';
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
  SidebarTrigger,
  SidebarHeader,
  SidebarFooter,
  SidebarContent,
} from '@/components/ui/sidebar';
import { Button } from './ui/button';
import { LogOut, Settings } from 'lucide-react';
import Link from 'next/link';

export function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <div className="min-h-screen">
        <Sidebar>
            <AppSidebar />
        </Sidebar>
        <SidebarInset>
            <header className="flex h-14 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-6 sticky top-0 z-30">
                <SidebarTrigger className="lg:hidden" />
                <h1 className="text-xl font-semibold tracking-tight font-headline">
                    Gestor Ágil de Suministros
                </h1>
            </header>
            <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
