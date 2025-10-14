'use client';

import { useState, useMemo, useEffect } from 'react';
import type { Supplier, Order } from '@/lib/types';
import { SupplierList } from './supplier-list';
import { SupplierDetails } from './supplier-details';
import { EntryFormSheet } from './entry-form-sheet';
import { EditSupplierDialog } from './edit-supplier-dialog';
import { PackageOpen, ArrowLeft, Loader2 } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useSuppliers } from '@/hooks/use-suppliers';
import {
  createSupplier,
  createOrder,
  updateSupplier,
  deleteSupplier,
} from '@/lib/client-actions';

interface ManagementClientProps {
  initialSuppliers: Supplier[]; // Will be empty, data is fetched client-side
}

export function ManagementClient({ initialSuppliers }: ManagementClientProps) {
  const { suppliers, isLoading: isLoadingSuppliers, refetchSuppliers } = useSuppliers();
  const [activeSupplierId, setActiveSupplierId] = useState<string | null>(null);

  const isMobile = useIsMobile();

  useEffect(() => {
    // This effect handles the initial selection of a supplier once data is loaded.
    if (!isLoadingSuppliers && suppliers.length > 0) {
      // If there's no active supplier or the active one is no longer in the list,
      // select the first one by default on desktop.
      const currentActiveExists = suppliers.some(s => s.id === activeSupplierId);
      if (!currentActiveExists && !isMobile) {
        setActiveSupplierId(suppliers[0].id);
      }
    } else if (!isLoadingSuppliers && suppliers.length === 0) {
      // If the list of suppliers is empty, clear the active selection.
      setActiveSupplierId(null);
    }
  }, [suppliers, isLoadingSuppliers, activeSupplierId, isMobile]);

  const [isAddingNewSupplier, setIsAddingNewSupplier] = useState(false);
  const [isAddingNewOrder, setIsAddingNewOrder] = useState(false);
  const [replicatedOrderData, setReplicatedOrderData] = useState<Order | null>(null);
  const [isEditingSupplier, setIsEditingSupplier] = useState(false);

  const activeSupplier = useMemo(() => {
    return suppliers.find(s => s.id === activeSupplierId);
  }, [suppliers, activeSupplierId]);

  const handleOpenNewSupplierForm = () => {
    setIsAddingNewSupplier(true);
    setIsAddingNewOrder(false);
    setReplicatedOrderData(null);
  };

  const handleOpenNewOrderForm = () => {
    setIsAddingNewOrder(true);
    setIsAddingNewSupplier(false);
    setReplicatedOrderData(null);
  };

  const handleReplicateOrder = (order: Order) => {
    setReplicatedOrderData(order);
    setIsAddingNewOrder(true);
    setIsAddingNewSupplier(false);
  };

  const handleFormClose = (newSupplierId?: string) => {
    setIsAddingNewSupplier(false);
    setIsAddingNewOrder(false);
    setReplicatedOrderData(null);
    // Data will refetch automatically due to real-time listeners in useSuppliers
    if (newSupplierId) {
      setActiveSupplierId(newSupplierId);
    }
  };
  
  const handleSupplierDeleted = () => {
    const newActiveId = suppliers.length > 1 ? suppliers.find(s => s.id !== activeSupplierId)?.id || null : null;
    setActiveSupplierId(newActiveId);
  };

  const showDetails = isMobile && activeSupplier;

  if (isLoadingSuppliers) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-4 text-lg">Cargando proveedores...</span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8 h-full relative">
      <div className={cn(
        "transition-transform duration-300 ease-in-out md:col-span-1 xl:col-span-1",
        isMobile && showDetails ? 'absolute h-full w-full -translate-x-full' : 'translate-x-0'
      )}>
        <SupplierList
          suppliers={suppliers}
          activeSupplierId={activeSupplierId}
          setActiveSupplierId={setActiveSupplierId}
          onAddNewSupplier={handleOpenNewSupplierForm}
        />
      </div>

      <div className={cn(
          "transition-transform duration-300 ease-in-out md:col-span-2 xl:col-span-3",
          isMobile && showDetails ? 'absolute h-full w-full translate-x-0' : 'translate-x-full md:translate-x-0',
          isMobile && !showDetails ? 'hidden' : 'block'
      )}>
        {activeSupplier ? (
          <>
            {isMobile && (
                <Button variant="ghost" onClick={() => setActiveSupplierId(null)} className="mb-4">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Volver a la lista
                </Button>
            )}
            <SupplierDetails
              supplier={activeSupplier}
              onAddNewOrder={handleOpenNewOrderForm}
              onEditSupplier={() => setIsEditingSupplier(true)}
              onReplicateOrder={handleReplicateOrder}
              onSupplierDeleted={handleSupplierDeleted}
            />
          </>
        ) : (
           !isMobile && (
            <div className="flex flex-col items-center justify-center h-full bg-card rounded-xl shadow-sm border border-dashed p-10 text-center">
              <PackageOpen className="h-16 w-16 text-muted-foreground/50 mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">
                Sin Proveedor Seleccionado
              </h3>
              <p className="text-muted-foreground">
                Selecciona un proveedor de la lista o registra uno nuevo para comenzar.
              </p>
            </div>
          )
        )}
      </div>

      <EntryFormSheet
        isOpen={isAddingNewSupplier || isAddingNewOrder}
        onClose={handleFormClose}
        isNewSupplierMode={isAddingNewSupplier}
        activeSupplier={activeSupplier}
        replicatedOrder={replicatedOrderData}
      />
        
      {activeSupplier && (
        <EditSupplierDialog
            isOpen={isEditingSupplier}
            onClose={() => {
              setIsEditingSupplier(false);
              // No need to manually refetch
            }}
            supplier={activeSupplier}
        />
      )}
    </div>
  );
}
