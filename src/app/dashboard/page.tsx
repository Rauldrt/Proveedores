import { getSuppliers } from '@/lib/data';
import { ManagementClient } from './_components/management-client';

export default async function DashboardPage() {
  const suppliers = await getSuppliers();

  return <ManagementClient initialSuppliers={suppliers} />;
}
