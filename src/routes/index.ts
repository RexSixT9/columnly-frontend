import { createBrowserRouter } from 'react-router';
import { signupAction } from './actions/auth/signup';
import { loginAction } from './actions/auth/login';
import { refreshTokenLoader } from './loaders/refreshToken';
import { RootLayout } from '@/components/layouts/Root';
import { settingsAction } from './actions/user/settings';
import homeLoader from './loaders/user/home';
import userBlogLoader from './loaders/user/blogs';
import blogDetailLoader from './loaders/user/blogDetail';
import AdminLayout from '@/components/layouts/AdminLayout';
import adminLoader from './loaders/admin/admin';
import { RootErrorBoundary } from '@/pages/error/Root';
import NotFound from '@/pages/error/NotFound';
import dashboardLoader from './loaders/admin/dashboard';
import { blogEditAction } from './actions/admin/blogEdit';
import { blogsAction } from './actions/admin/blogsAction';
import allBlogsLoader from './loaders/admin/blogs';
import allCommentsLoader from './loaders/admin/comments';
import allUsersLoader from './loaders/admin/users';
import { blogCreateAction } from './actions/admin/blogCreate';
import RouteFallback from '@/components/RouteFallback';
import blogDetailWithCommentsLoader from './loaders/user/blogDetailWithComments';
import {
  latestBlogsLoader,
  popularBlogsLoader,
} from './loaders/user/discover';
import { blogStatusAction } from './actions/admin/blogStatus';
import {
  bootstrapRefreshLoader,
  bootstrapRefreshMiddleware,
} from './loaders/bootstrap';

const routes = [
  {
    path: '/login',
    lazy: () =>
      import('@/pages/auth/Login').then(({ Login }) => ({ Component: Login })),
    action: loginAction,
  },
  {
    path: '/signup',
    lazy: () =>
      import('@/pages/auth/Signup').then(({ Signup }) => ({ Component: Signup })),
    action: signupAction,
  },
  {
    path: 'refresh-token',
    loader: refreshTokenLoader,
  },
  {
    path: '/',
    Component: RootLayout,
    ErrorBoundary: RootErrorBoundary,
    children: [
      {
        index: true,
        lazy: () =>
          import('@/pages/user/Home').then(({ default: Component }) => ({
            Component,
          })),
        loader: homeLoader,
      },
      {
        path: 'blogs',
        lazy: () =>
          import('@/pages/user/Blogs').then(({ default: Component }) => ({
            Component,
          })),
        loader: userBlogLoader,
      },
      {
        path: 'blogs/:slug',
        lazy: () =>
          import('@/pages/user/BlogDetail').then(({ BlogDetail }) => ({
            Component: BlogDetail,
          })),
        loader: blogDetailWithCommentsLoader,
      },
      {
        path: 'latest',
        lazy: () =>
          import('@/pages/user/Discover').then(({ Latest }) => ({
            Component: Latest,
          })),
        loader: latestBlogsLoader,
      },
      {
        path: 'popular',
        lazy: () =>
          import('@/pages/user/Discover').then(({ Popular }) => ({
            Component: Popular,
          })),
        loader: popularBlogsLoader,
      },
      {
        path: 'terms',
        lazy: () =>
          import('@/pages/legal/Legal').then(({ Terms }) => ({
            Component: Terms,
          })),
      },
      {
        path: 'privacy',
        lazy: () =>
          import('@/pages/legal/Legal').then(({ Privacy }) => ({
            Component: Privacy,
          })),
      },
      {
        path: '*',
        Component: NotFound,
      },
    ],
  },
  {
    path: '/admin',
    Component: AdminLayout,
    loader: adminLoader,
    ErrorBoundary: RootErrorBoundary,
    children: [
      {
        path: 'dashboard',
        lazy: () =>
          import('@/pages/admin/Dashboard').then(({ Dashboard }) => ({
            Component: Dashboard,
          })),
        loader: dashboardLoader,
        handle: { breadcrumb: 'Dashboard' },
      },
      {
        path: 'blogs',
        lazy: () =>
          import('@/pages/admin/Blogs').then(({ Blogs }) => ({ Component: Blogs })),
        loader: allBlogsLoader,
        action: blogsAction,
        handle: {
          breadcrumb: 'Blogs',
        },
      },
      {
        path: 'blogs/create',
        lazy: () =>
          import('@/pages/admin/BlogCreate').then(({ BlogCreate }) => ({
            Component: BlogCreate,
          })),
        action: blogCreateAction,
        handle: {
          breadcrumb: 'Create Blog',
        },
      },
      {
        path: 'blogs/:slug/edit',
        lazy: () =>
          import('@/pages/admin/BlogEdit').then(({ BlogEdit }) => ({
            Component: BlogEdit,
          })),
        loader: blogDetailLoader,
        action: blogEditAction,
        handle: {
          breadcrumb: 'Edit Blog',
        },
      },
      {
        path: 'blogs/:slug/status',
        action: blogStatusAction,
      },
      {
        path: 'comments',
        lazy: () =>
          import('@/pages/admin/Comments').then(({ Comments }) => ({
            Component: Comments,
          })),
        loader: allCommentsLoader,
        handle: {
          breadcrumb: 'Comments',
        },
      },
      {
        path: 'users',
        lazy: () =>
          import('@/pages/admin/Users').then(({ Users }) => ({
            Component: Users,
          })),
        loader: allUsersLoader,
        handle: {
          breadcrumb: 'Users',
        },
      },
    ],
  },
  {
    path: '/settings',
    action: settingsAction,
  },
];

const router = createBrowserRouter([
  {
    HydrateFallback: RouteFallback,
    middleware: [bootstrapRefreshMiddleware],
    loader: bootstrapRefreshLoader,
    children: routes,
  },
]);

export default router;
