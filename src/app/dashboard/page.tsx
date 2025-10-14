import { getSuppliers } from '@/lib/data';
import { ManagementClient } from './_components/management-client';
import { Suspense } from 'react';

// This component fetches data on the server and passes it to the client component.
async function DashboardData() {
  const initialSuppliers = await getSuppliers();
  return <ManagementClient initialSuppliers={initialSuppliers} />;
}

export default function DashboardPage() {
  return (
    // The Suspense boundary is good practice for components that fetch data.
    <Suspense fallback={<div className="flex items-center justify-center h-full">Cargando...</div>}>
      <DashboardData />
    </Suspense>
  );
}
