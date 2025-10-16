'use client';
import {
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  BrainCircuit,
  Boxes,
  Users,
  LayoutDashboard,
  Settings,
  LogOut,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

export function AppSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const isActive = (path: string) => {
    return pathname === path;
  };

  const handleLinkClick = () => {
    setOpenMobile(false);
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast({ title: 'Has cerrado sesión.' });
      router.push('/login');
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudo cerrar la sesión.',
      });
    }
  };

  return (
    <>
      <SidebarHeader className="p-4">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 font-headline text-lg font-semibold text-primary-foreground"
        >
          <Boxes className="h-6 w-6 text-accent" />
          <span>Gestor Ágil</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <SidebarMenuItem onClick={handleLinkClick}>
            <SidebarMenuButton
              asChild
              isActive={isActive('/dashboard')}
              tooltip={{ children: 'Gestión de Proveedores' }}
            >
              <Link href="/dashboard">
                <LayoutDashboard />
                <span>Gestión</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem onClick={handleLinkClick}>
            <SidebarMenuButton
              asChild
              isActive={isActive('/dashboard/predict')}
              tooltip={{ children: 'Predecir Demanda' }}
            >
              <Link href="/dashboard/predict">
                <BrainCircuit />
                <span>Predecir Demanda</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem onClick={handleLinkClick}>
            <SidebarMenuButton
              asChild
              isActive={isActive('/dashboard/recommend')}
              tooltip={{ children: 'Recomendar Proveedores' }}
            >
              <Link href="/dashboard/recommend">
                <Users />
                <span>Recomendar Proveedores</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip={{ children: 'Ajustes' }}>
              <Settings />
              <span>Ajustes</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleSignOut}
              tooltip={{ children: 'Cerrar Sesión' }}
            >
              <LogOut />
              <span>Cerrar Sesión</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
