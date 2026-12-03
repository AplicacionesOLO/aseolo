import { Navigate } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import NotFound from '@/pages/NotFound';
import Home from '@/pages/home/page';
import Acceso from '@/pages/acceso/page';
import ProtectedRoute from '@/components/feature/ProtectedRoute';
import AsociadoLayout from '@/pages/asociado/components/AsociadoLayout';
import PerfilAsociado from '@/pages/asociado/perfil/page';
import BeneficiosAsociado from '@/pages/asociado/beneficios/page';
import CalculadoraAsociado from '@/pages/asociado/calculadora/page';
import MisSolicitudes from '@/pages/asociado/solicitudes/page';
import AdminLayout from '@/pages/admin/components/AdminLayout';
import AdminTablero from '@/pages/admin/page';
import AdminContenido from '@/pages/admin/contenido/page';
import AdminMensajes from '@/pages/admin/mensajes/page';
import AdminSesiones from '@/pages/admin/sesiones/page';
import AdminSesionDetalle from '@/pages/admin/sesiones/detalle/page';
import AdminTareas from '@/pages/admin/tareas/page';
import AdminCreditos from '@/pages/admin/creditos/page';
import AdminConfiguracion from '@/pages/admin/configuracion/page';

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/acceso',
    element: <Acceso />,
  },
  {
    path: '/mi',
    element: (
      <ProtectedRoute>
        <AsociadoLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/mi/perfil" replace /> },
      { path: 'perfil', element: <PerfilAsociado /> },
      { path: 'beneficios', element: <BeneficiosAsociado /> },
      { path: 'calculadora', element: <CalculadoraAsociado /> },
      { path: 'solicitudes', element: <MisSolicitudes /> },
    ],
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute requiereInterno>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <AdminTablero /> },
      { path: 'contenido', element: <AdminContenido /> },
      { path: 'mensajes', element: <AdminMensajes /> },
      { path: 'sesiones', element: <AdminSesiones /> },
      { path: 'sesiones/:id', element: <AdminSesionDetalle /> },
      { path: 'tareas', element: <AdminTareas /> },
      { path: 'creditos', element: <AdminCreditos /> },
      { path: 'configuracion', element: <AdminConfiguracion /> },
    ],
  },
  {
    path: '*',
    element: <NotFound />,
  },
];

export default routes;