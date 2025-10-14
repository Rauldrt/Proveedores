import { getSuppliers } from '@/lib/data';
import { ManagementClient } from './_components/management-client';
import { Suspense } from 'react';

async function DashboardData() {
  const initialSuppliers = await getSuppliers();
  return <ManagementClient initialSuppliers={initialSuppliers} />;
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <DashboardData />
    </Suspense>
  );
}
