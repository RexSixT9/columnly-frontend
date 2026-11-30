import { Outlet } from 'react-router';

import { SidebarProvider, SidebarInset } from '../ui/sidebar';
import { AppSidebar } from '../AppSidebar';
import TopAppBar from '../TopAppBar';

const AdminLayout = () => {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className='relative min-w-0 max-h-[calc(100dvh-16px)] overflow-x-hidden overflow-y-auto'>
        <TopAppBar />
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  );
};

export default AdminLayout;
