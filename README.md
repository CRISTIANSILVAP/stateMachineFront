# Order Management System - Frontend

Sistema de gestión de órdenes, productos y máquina de estados construido con React, TypeScript y Vite.

## Descripción

Frontend que consume la API REST para:
- **CRUD de Productos**: Crear, listar, actualizar y eliminar productos.
- **Gestión de Órdenes**: Crear órdenes, seleccionar productos y visualizar el total automáticamente.
- **State Machine Visual**: Diagrama interactivo que muestra los estados de una orden y las transiciones válidas.
- **Eventos de Órdenes**: Enviar eventos que cambian el estado de la orden según la máquina de estados.

## Tecnologías Utilizadas

- **React 19.2.5** - Librería UI
- **TypeScript 6.0** - Tipado estático
- **Vite 8.0** - Build tool y dev server
- **Google Fonts** - Tipografía (Inter, Plus Jakarta Sans)
- **CSS Moderno** - Variables CSS, gradientes, flexbox/grid

## Requisitos Previos

- Node.js 18+
- npm 9+

## Instalación

Clonar el repositorio y navegar a la carpeta del proyecto:

```bash
cd order-frontend
npm install
```

## Scripts Disponibles

### `npm run dev`
Inicia el servidor de desarrollo con HMR (Hot Module Replacement).
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173` por defecto.

### `npm run build`
Compila el proyecto para producción (TypeScript + Vite).
```bash
npm run build
```

La salida se genera en la carpeta `dist/`.

### `npm run lint`
Ejecuta ESLint para validar el código.
```bash
npm run lint
```

### `npm run preview`
Muestra una vista previa del build de producción.
```bash
npm run preview
```

## Configuración de la API

La aplicación espera que la API REST esté disponible en `http://localhost:5000` por defecto.

Si necesitas cambiar la URL de la API, edita `src/api/client.ts` en la línea donde se define la base URL.

### Endpoints esperados:
- `GET /products` - Obtener lista de productos
- `POST /products` - Crear producto
- `PUT /products/:id` - Actualizar producto
- `DELETE /products/:id` - Eliminar producto
- `GET /orders` - Obtener lista de órdenes
- `POST /orders/create` - Crear orden
- `POST /orders/:id/events` - Enviar evento a una orden

## Estructura del Proyecto

```
src/
├── api/              # Cliente HTTP
├── components/       # Componentes React
│   ├── OrderForm.tsx          # Formulario de creación de órdenes
│   ├── OrderViewer.tsx        # Visor y gestor de órdenes
│   ├── OrderStateDiagram.tsx  # Diagrama visual de estados
│   ├── ProductForm.tsx        # Formulario de productos
│   ├── ProductList.tsx        # Lista de productos (CRUD)
│   └── StateBadge.tsx         # Badge visual para estados
├── pages/            # Páginas principales
│   ├── OrdersPage.tsx   # Página de órdenes
│   └── ProductsPage.tsx # Página de productos
├── services/         # Servicios HTTP
├── types/            # Tipos TypeScript
├── styles/           # Estilos globales
├── App.tsx           # Componente raíz
└── main.tsx          # Punto de entrada
```




