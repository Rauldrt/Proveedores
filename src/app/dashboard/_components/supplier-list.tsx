'use client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { Supplier } from '@/lib/types';
import { PlusCircle } from 'lucide-react';

interface SupplierListProps {
  suppliers: Supplier[];
  activeSupplierId: string | null;
  setActiveSupplierId: (id: string) => void;
  onAddNewSupplier: () => void;
}

export function SupplierList({
  suppliers,
  activeSupplierId,
  setActiveSupplierId,
  onAddNewSupplier,
}: SupplierListProps) {
  return (
    <Card className="h-full lg:h-auto lg:sticky lg:top-24">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-2xl font-bold font-headline">
          Proveedores
        </CardTitle>
        <span className="text-sm font-bold text-primary-foreground bg-primary/80 rounded-full h-6 w-6 flex items-center justify-center">
          {suppliers.length}
        </span>
      </CardHeader>
      <CardContent className="p-4">
        <Button onClick={onAddNewSupplier} className="w-full mb-4" variant="outline">
          <PlusCircle className="mr-2 h-4 w-4" />
          Registrar Proveedor
        </Button>
        <ScrollArea className="h-[calc(100vh-20rem)] lg:h-[calc(100vh-18rem)]">
          <ul className="space-y-2 pr-4">
            {suppliers.map(supplier => (
              <li key={supplier.id}>
                <button
                  onClick={() => setActiveSupplierId(supplier.id)}
                  className={cn(
                    'w-full text-left p-3 rounded-lg transition-colors duration-150 flex justify-between items-center',
                    activeSupplierId === supplier.id
                      ? 'bg-primary/20 text-primary-foreground font-semibold'
                      : 'bg-secondary/50 hover:bg-secondary'
                  )}
                >
                  <span className="truncate">{supplier.name}</span>
                  <span className="text-xs text-muted-foreground whitespace-nowrap pl-2">
                    {supplier.orders.length} pedidos
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
