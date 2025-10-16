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
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-2xl font-bold font-headline">
          Proveedores
        </CardTitle>
        <span className="text-sm font-bold text-primary-foreground bg-primary/80 rounded-full h-6 w-6 flex items-center justify-center">
          {suppliers.length}
        </span>
      </CardHeader>
      <CardContent className="p-4 flex flex-col h-[calc(100%-4.5rem)]">
        <Button onClick={onAddNewSupplier} className="w-full mb-4" variant="outline">
          <PlusCircle className="mr-2 h-4 w-4" />
          Registrar Proveedor
        </Button>
        <ScrollArea className="flex-grow">
          <ul className="space-y-2 pr-4">
            {suppliers.map(supplier => (
              <li key={supplier.id}>
                <button
                  onClick={() => setActiveSupplierId(supplier.id)}
                  className={cn(
                    'w-full text-left p-3 rounded-lg transition-all duration-200 flex justify-between items-center border shadow-sm',
                    activeSupplierId === supplier.id
                      ? 'bg-primary text-primary-foreground font-bold shadow-md scale-105 border-primary-foreground/10'
                      : 'bg-secondary/50 hover:bg-secondary border-border'
                  )}
                >
                  <span className="truncate">{supplier.name}</span>
                  <span className={cn('text-xs whitespace-nowrap pl-2', activeSupplierId === supplier.id ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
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
