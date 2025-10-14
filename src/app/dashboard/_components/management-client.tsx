'use client';

import { useState, useMemo, useEffect } from 'react';
import type { Supplier, Order } from '@/lib/types';
import { SupplierList } from './supplier-list';
import { SupplierDetails } from './supplier-details';
import { EntryFormSheet } from './entry-form-sheet';
import { EditSupplierDialog } from './edit-supplier-dialog';
import { PackageOpen, ArrowLeft } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getSuppliers } from '@/lib/data';

interface ManagementClientProps {
  initialSuppliers: Supplier[];
}

export function ManagementClient({ initialSuppliers: serverInitialSuppliers }: ManagementClientProps) {
  const [suppliers, setSuppliers] = useState<Supplier[]>(serverInitialSuppliers);
  const [activeSupplierId, setActiveSupplierId] = useState<string | null>(
    serverInitialSuppliers.length > 0 ? serverInitialSuppliers[0].id : null
  );
  
  const isMobile = useIsMobile();

  useEffect(() => {
    // This effect ensures that if the server-provided list changes (e.g., via revalidation),
    // the client state is updated. It also handles the initial selection logic robustly.
    setSuppliers(serverInitialSuppliers);

    const currentActive = serverInitialSuppliers.find(s => s.id === activeSupplierId);

    // If there is no active supplier OR the current active supplier is no longer in the list
    if ((!currentActive || !activeSupplierId) && serverInitialSuppliers.length > 0 && !isMobile) {
      // Default to selecting the first supplier in the list on desktop
      setActiveSupplierId(serverInitialSuppliers[0].id);
    } else if (serverInitialSuppliers.length === 0) {
      // If the list becomes empty, clear the active supplier
      setActiveSupplierId(null);
    }
  }, [serverInitialSuppliers, isMobile]);


  const refreshSuppliers = async () => {
    const freshSuppliers = await getSuppliers();
    setSuppliers(freshSuppliers);

    const currentActiveExists = freshSuppliers.some(s => s.id === activeSupplierId);
    if (!currentActiveExists && freshSuppliers.length > 0) {
      setActiveSupplierId(freshSuppliers[0].id);
    } else if (freshSuppliers.length === 0) {
      setActiveSupplierId(null);
    }
  };
  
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

  const handleFormClose = async (newSupplierId?: string) => {
    setIsAddingNewSupplier(false);
    setIsAddingNewOrder(false);
    setReplicatedOrderData(null);
    
    await refreshSuppliers();
    
    if (newSupplierId) {
        setActiveSupplierId(newSupplierId);
    }
  };

  const handleSupplierDeleted = async () => {
    setActiveSupplierId(null);
    await refreshSuppliers();
  }
  
  const showDetails = isMobile && activeSupplier;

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
              refreshSuppliers();
            }}
            supplier={activeSupplier}
        />
      )}
    </div>
  );
}
