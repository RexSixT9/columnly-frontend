import { Login } from '@/pages/auth/Login';
import { Signup } from '@/pages/auth/Signup';
import { createBrowserRouter } from 'react-router';
import { signupAction } from './actions/auth/signup';
import { loginAction } from './actions/auth/login';
import { refreshTokenLoader } from './loaders/refreshToken';
import { RootLayout } from '@/components/layouts/Root';
import { settingsAction } from './actions/user/settings';
import Home from '@/pages/user/Home';
import Blogs from '@/pages/user/Blogs';
import { Latest, Popular } from '@/pages/user/Discover';
import { Blogs as AdminBlogs } from '@/pages/admin/Blogs';
import { BlogDetail } from '@/pages/user/BlogDetail';
import homeLoader from './loaders/user/home';
import userBlogLoader from './loaders/user/blogs';
import blogDetailLoader from './loaders/user/blogDetail';
import AdminLayout from '@/components/layouts/AdminLayout';
import adminLoader from './loaders/admin/admin';
import { RootErrorBoundary } from '@/pages/error/Root';
import NotFound from '@/pages/error/NotFound';
import { Privacy, Terms } from '@/pages/legal/Legal';
import { Dashboard } from '@/pages/admin/Dashboard';
import dashboardLoader from './loaders/admin/dashboard';
import { blogEditAction } from './actions/admin/blogEdit';
import { blogsAction } from './actions/admin/blogsAction';
import allBlogsLoader from './loaders/admin/blogs';
import allCommentsLoader from './loaders/admin/comments';
import { Comments } from '@/pages/admin/Comments';
import allUsersLoader from './loaders/admin/users';
import { Users } from '@/pages/admin/Users';
import { BlogCreate } from '@/pages/admin/BlogCreate';
import { blogCreateAction } from './actions/admin/blogCreate';
import { BlogEdit } from '@/pages/admin/BlogEdit';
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
    Component: Login,
    action: loginAction,
  },
  {
    path: '/signup',
    Component: Signup,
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
        Component: Home,
        loader: homeLoader,
      },
      {
        path: 'blogs',
        Component: Blogs,
        loader: userBlogLoader,
      },
      {
        path: 'blogs/:slug',
        Component: BlogDetail,
        loader: blogDetailWithCommentsLoader,
      },
      {
        path: 'latest',
        Component: Latest,
        loader: latestBlogsLoader,
      },
      {
        path: 'popular',
        Component: Popular,
        loader: popularBlogsLoader,
      },
      {
        path: 'terms',
        Component: Terms,
      },
      {
        path: 'privacy',
        Component: Privacy,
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
        Component: Dashboard,
        loader: dashboardLoader,
        handle: { breadcrumb: 'Dashboard' },
      },
      {
        path: 'blogs',
        Component: AdminBlogs,
        loader: allBlogsLoader,
        action: blogsAction,
        handle: {
          breadcrumb: 'Blogs',
        },
      },
      {
        path: 'blogs/create',
        Component: BlogCreate,
        action: blogCreateAction,
        handle: {
          breadcrumb: 'Create Blog',
        },
      },
      {
        path: 'blogs/:slug/edit',
        Component: BlogEdit,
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
        Component: Comments,
        loader: allCommentsLoader,
        handle: {
          breadcrumb: 'Comments',
        },
      },
      {
        path: 'users',
        Component: Users,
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
