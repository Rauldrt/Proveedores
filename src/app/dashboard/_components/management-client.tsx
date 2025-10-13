'use client';

import { useState, useMemo, useEffect } from 'react';
import type { Supplier, Order } from '@/lib/types';
import { SupplierList } from './supplier-list';
import { SupplierDetails } from './supplier-details';
import { EntryFormSheet } from './entry-form-sheet';
import { EditSupplierDialog } from './edit-supplier-dialog';
import { PackageOpen } from 'lucide-react';

interface ManagementClientProps {
  initialSuppliers: Supplier[];
}

export function ManagementClient({ initialSuppliers }: ManagementClientProps) {
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [activeSupplierId, setActiveSupplierId] = useState<string | null>(
    initialSuppliers[0]?.id || null
  );

  useEffect(() => {
    setSuppliers(initialSuppliers);
    if (!activeSupplierId && initialSuppliers.length > 0) {
      setActiveSupplierId(initialSuppliers[0].id);
    }
  }, [initialSuppliers, activeSupplierId]);
  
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
    if (newSupplierId) {
        setActiveSupplierId(newSupplierId);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-8 h-full">
      <div className="lg:col-span-1 xl:col-span-1">
        <SupplierList
          suppliers={suppliers}
          activeSupplierId={activeSupplierId}
          setActiveSupplierId={setActiveSupplierId}
          onAddNewSupplier={handleOpenNewSupplierForm}
        />
      </div>

      <div className="lg:col-span-2 xl:col-span-3">
        {activeSupplier ? (
          <SupplierDetails
            supplier={activeSupplier}
            onAddNewOrder={handleOpenNewOrderForm}
            onEditSupplier={() => setIsEditingSupplier(true)}
            onReplicateOrder={handleReplicateOrder}
            onSupplierDeleted={() => setActiveSupplierId(null)}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full bg-card rounded-xl shadow-sm border border-dashed p-10 text-center">
            <PackageOpen className="h-16 w-16 text-muted-foreground/50 mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Sin Proveedor Seleccionado
            </h3>
            <p className="text-muted-foreground">
              Selecciona un proveedor de la lista o registra uno nuevo para comenzar.
            </p>
          </div>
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
            onClose={() => setIsEditingSupplier(false)}
            supplier={activeSupplier}
        />
      )}
    </div>
  );
}
