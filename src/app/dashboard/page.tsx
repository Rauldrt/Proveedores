import { ManagementClient } from './_components/management-client';

// This page now renders the client component directly without server-side data fetching.
export default function DashboardPage() {
  return (
      <ManagementClient initialSuppliers={[]} />
  );
}
