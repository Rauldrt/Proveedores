'use client';
import { useState } from 'react';
import type { Supplier, Order } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit, PlusCircle, Trash2 } from 'lucide-react';
import { OrderHistoryItem } from './order-history-item';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';
import { deleteSupplier } from '@/lib/actions';

interface SupplierDetailsProps {
  supplier: Supplier;
  onAddNewOrder: () => void;
  onEditSupplier: () => void;
  onReplicateOrder: (order: Order) => void;
  onSupplierDeleted: () => void;
}

export function SupplierDetails({
  supplier,
  onAddNewOrder,
  onEditSupplier,
  onReplicateOrder,
  onSupplierDeleted
}: SupplierDetailsProps) {

  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const { toast } = useToast();

  const handleDelete = async () => {
    const result = await deleteSupplier(supplier.id);
    if (result.success) {
      toast({
        title: "Éxito",
        description: result.message,
        variant: 'default',
      });
      onSupplierDeleted();
    } else {
      toast({
        title: "Error",
        description: result.message,
        variant: "destructive",
      });
    }
    setIsDeleteAlertOpen(false);
  };

  return (
    <Card className="shadow-lg h-full overflow-y-auto">
      <CardHeader>
        <div className="flex flex-col md:flex-row items-start justify-between gap-4">
            <div>
                <CardTitle className="text-2xl md:text-3xl font-bold font-headline text-primary-foreground/90">{supplier.name}</CardTitle>
                <CardDescription className="text-base mt-2">
                    <p><strong>Contacto:</strong> {supplier.contact || 'N/A'}</p>
                    <p><strong>Teléfono:</strong> {supplier.phone || 'N/A'}</p>
                </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2 w-full md:w-auto">
                <Button variant="outline" size="sm" onClick={onEditSupplier} className="flex-1 md:flex-none">
                    <Edit className="mr-2 h-4 w-4" /> Editar
                </Button>
                <Button variant="default" size="sm" onClick={onAddNewOrder} className="flex-1 md:flex-none">
                    <PlusCircle className="mr-2 h-4 w-4" /> Pedido
                </Button>
                <Button variant="destructive" size="sm" onClick={() => setIsDeleteAlertOpen(true)} className="w-full md:w-auto mt-2 md:mt-0">
                    <Trash2 className="mr-2 h-4 w-4" /> Eliminar
                </Button>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <h3 className="text-xl md:text-2xl font-bold font-headline text-foreground/90 mb-4 border-t pt-6">
            Historial de Pedidos ({supplier.orders.length})
        </h3>
        <div className="space-y-3">
            {supplier.orders.length > 0 ? (
                [...supplier.orders].sort((a, b) => new Date(b.date as string).getTime() - new Date(a.date as string).getTime()).map(order => (
                    <OrderHistoryItem
                        key={order.id}
                        order={order}
                        supplierName={supplier.name}
                        onReplicate={onReplicateOrder}
                    />
                ))
            ) : (
                <div className="text-center py-10 px-4 bg-secondary/30 rounded-lg">
                    <p className="text-muted-foreground">No hay pedidos registrados para este proveedor.</p>
                </div>
            )}
        </div>
      </CardContent>

      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Está seguro de que desea eliminar este proveedor?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará permanentemente el proveedor y todo su historial de pedidos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
