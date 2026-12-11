import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { authRoutes } from './routes/auth.routes';
import AuthLayout from './layouts/AuthLayout';
import RootLayout from './layouts/RootLayout';
import { baseRoutes } from './routes/base.routes';
import { profileRoutes } from './routes/profile.routes';
import NotFoundPage from './pages/error/NotFound';
import RouteErrorPage from './pages/error/RouteError';
import { AuthProvider } from './context/AuthProvider';
import { roomRoutes } from './routes/rooms.routes';
import { ThemeProvider } from './components/theme-provider';

const router = createBrowserRouter([
  {
    path: '/auth',
    element: <AuthLayout />,
    errorElement: <RouteErrorPage />,
    children: authRoutes
  },
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: baseRoutes
  },
  {
    path: '/profile',
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: profileRoutes
  },
  {
    path: '/rooms',
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: roomRoutes
  },
  {
    path: "*",
    element: <NotFoundPage />,
    errorElement: <RouteErrorPage />,
  },
])

function App() {
  return (
    <AuthProvider>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <RouterProvider router={router} />
      </ThemeProvider>
    </AuthProvider>
  )
}

export default App
