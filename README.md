# OrionIA — Plataforma Web Empresarial Full-Stack

![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7.2-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_4-339933?logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-pg_8.16-4169E1?logo=postgresql&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT_%2B_2FA_TOTP-8B5CF6)
![i18n](https://img.shields.io/badge/Idiomas-ES_%7C_EN-blue)

**OrionIA** es una plataforma web empresarial full-stack de desarrollo de software escalable orientada a cualquier organización a nivel global. Combina un frontend moderno en **React + Vite** con una API REST en **Node.js / Express** conectada a **PostgreSQL**.

![OrionIA Hero — Construyendo el Futuro](docs/screenshots/01-landing-hero.jpg)

---

## 🎯 Objetivo del Proyecto

> *"OrionIA es una plataforma web empresarial moderna, creada para centralizar, optimizar y escalar los procesos clave de una organización mediante tecnología robusta y flexible. Está diseñada desde su base para crecer, adaptarse y evolucionar según las necesidades del negocio, sin depender de soluciones rígidas o sistemas cerrados."*
> — **David Mauricio Neira Santamaría**, Fundador y CEO de OrionIA.

El objetivo principal es ofrecer en un único ecosistema digital integrado:

- Gestión segura de identidad y acceso empresarial (registro, inicio de sesión, JWT, 2FA con Google Authenticator, acceso por PIN y control de expiración por inactividad).
- Centro corporativo de cuenta y perfil personal multiusuario.
- Sistema de mensajería y correo corporativo interno con notificaciones de seguridad.
- Centro de atención al cliente 24/7 con asistente virtual, carga de archivos adjuntos y generación de **radicado confidencial de 11 dígitos**.
- Tienda e-commerce integrada con catálogo, búsqueda, filtros, favoritos, carrito de compras y conversión multimoneda.
- Plataforma de planes de servicios empresariales (Básico / Experto, Mensual / Anual) y gestión de métodos de pago.
- Experiencia bilingüe (Español e Inglés) persistente en toda la aplicación.

---

## ✨ Funcionalidades Principales

### 1. Portal Principal y Catálogo de Servicios
- **Landing page interactiva** (`Construyendo el Futuro`) con navegación a Inicio, Productos, Servicios y Acerca de Nosotros.
- **6 líneas de servicios empresariales**:
  1. Infraestructura y operación TI (`Cloud Computing`, `DevOps`, `Infraestructura`)
  2. Análisis, gestión y explotación de datos (`Analytics`, `Big Data`, `Data Science`)
  3. Servicios financieros y contables (`Contabilidad`, `Facturación`, `Pagos`)
  4. Protección y confianza digital (`Ciberseguridad`, `Encriptación`)
  5. IA y automatización inteligente (`Machine Learning`, `NLP`)
  6. Organización y control del negocio (`CRM`, `ERP`, `Proyectos`)
- Sección de visión del fundador y llamado a la acción (*"¿Listo para Escalar?"*).
- **Indicador de estado de conexión** en tiempo real con el backend.
- **Selector de idioma** global (**Español** e **Inglés**) con persistencia en `localStorage`.

### 2. Autenticación, Seguridad y Control de Sesiones
- **Registro e inicio de sesión** con validación de credenciales cifradas mediante `bcryptjs` y emisión de tokens **JWT**.
- **Verificación en 2 pasos (2FA / TOTP)** compatible con **Google Authenticator** (generación de QR con `qrcode`, validación de código de 6 dígitos con `speakeasy` / `otplib`).
- **Acceso rápido con PIN** configurable por usuario autenticado.
- **Recuperación y cambio de contraseña** con verificación mediante código de seguridad por correo electrónico (**Nodemailer / SMTP**) o SMS (**Twilio**).
- **Expiración de sesión por inactividad** configurable por usuario (`InactivityLogout`).
- **Historial de inicios de sesión** y notificaciones automáticas de acceso y cambios de seguridad.

### 3. Perfil Multiusuario y Configuración de Cuenta
- **Dashboard de perfil de miembro** con accesos directos a: *Plataforma OrionIA*, *Tienda*, *Servicio al Cliente* y *Email*.
- **Panel de Configuración de Cuenta** organizado en 6 módulos:
  - **Información Personal** (foto de perfil almacenada en base de datos, nombre completo, correo electrónico, teléfono con selector de país, ubicación y cargo/profesión).
  - **Seguridad y Acceso** (contraseña, 2FA, PIN y sesiones activas).
  - **Notificaciones** (alertas, correos y preferencias de aviso).
  - **Conexiones e IA** (modelos de IA, APIs y herramientas externas).
  - **Plan y Facturación** (suscripción activa, pagos y facturas).
  - **Gestión de la Cuenta** (privacidad, datos y opciones avanzadas).
- Aislamiento estricto por usuario autenticado y limpieza automática de datos locales al cerrar sesión.

### 4. Correo Corporativo Interno (`@orionia.com`)
- **Bandeja de entrada corporativa** con diseño moderno tipo webmail.
- Redacción y envío de correos con soporte para **archivos adjuntos** (`multer`).
- Organización por carpetas (**Bandeja de entrada**, **Destacados**, **Pospuestos**, **Enviados**, **Borradores**, **Archivados**, **Papelera**) con contadores dinámicos.
- Clasificación por etiquetas (**Servicios**, **Productos**, **Personal**) y buscador global de mensajes, contactos y archivos.
- Registro automático de **notificaciones de seguridad** (bienvenida, inicio de sesión y códigos de cambio de contraseña).
- Menú de navegación rápido desde el avatar hacia Principal, Mi Cuenta, Plataforma OrionIA, Tienda OrionIA, Servicio al Cliente y Cerrar Sesión.

### 5. Centro de Atención al Cliente e IA con Radicado Confidencial
- **KPIs en tiempo real**: Total de solicitudes, Resueltas, Pendientes y Satisfacción.
- **Asistente Virtual (Chatbot)** con flujo guiado por categorías:
  - *Reclamo*
  - *Derecho de petición*
  - *Sugerencia*
  - *Consulta*
  - *Felicitaciones*
- **Adjunto de documentos** (hasta 5 archivos por solicitud con `multer`).
- **Generación automática de Radicado aleatorio de 11 dígitos** (almacenado en PostgreSQL como `BIGINT` en la tabla `ServicioCliente`), mostrado en la confirmación del asistente y en el historial al lado derecho de la fecha.
- **Confidencialidad total por usuario**: tanto la creación como la consulta del historial están protegidas por JWT, devolviendo únicamente las solicitudes pertenecientes al usuario con sesión activa.

### 6. Tienda OrionIA (E-commerce)
- Navegación por pestañas: **Lista de Productos**, **Favoritos** y **Carrito de Compras**.
- **Buscador de productos** y **filtros por categoría** (*Todos*, *Electrónicos*, *Wearables*, entre otros).
- **Soporte multimoneda** (conversión base USD): `USD`, `EUR`, `GBP`, `JPY`, `CAD`, `AUD`, `CHF`, `CNY` y `COP`.
- Vista de **detalle de producto** (`/descripcionproducto/:id`).
- Panel de control para gestión y creación de productos y categorías (`/control`).

### 7. Plataforma de Planes, Suscripciones y Pagos
- Tarjetas interactivas de planes empresariales por área (**Tecnología**, **Datos e IA**, **Finanzas**).
- Alternancia dinámica entre **Plan Básico / Plan Experto** y facturación **Mensual / Anual**.
- Validación de aceptación de términos y condiciones y política de confidencialidad.
- Módulo de **pago y gestión de tarjeta de débito** (`/pago`).

---

## 📸 Galería de Capturas de Pantalla

### Portal Principal y Servicios

| Landing Page (Hero) | Nuestros Servicios |
| :---: | :---: |
| ![Landing Hero](docs/screenshots/01-landing-hero.jpg) | ![Nuestros Servicios](docs/screenshots/02-nuestros-servicios.jpg) |

| Detalle de Tarjetas de Servicios | Visión del Fundador CEO |
| :---: | :---: |
| ![Detalle Nuestros Servicios](docs/screenshots/04-nuestros-servicios-detalle.jpg) | ![Visión CEO](docs/screenshots/03-vision-ceo.jpg) |

### Autenticación y Verificación en 2 Pasos (2FA)

| Inicio de Sesión | Validación de Credenciales / 2FA |
| :---: | :---: |
| ![Login](docs/screenshots/05-login.jpg) | ![Verificando 2FA](docs/screenshots/06-login-verificando-2fa.jpg) |

![Modal de Verificación en 2 Pasos con Google Authenticator](docs/screenshots/07-verificacion-2fa.png)

### Perfil de Usuario y Configuración de Cuenta

| Dashboard de Perfil | Configuración de Cuenta |
| :---: | :---: |
| ![Perfil de Usuario](docs/screenshots/08-perfil-usuario.jpg) | ![Configuración de Cuenta](docs/screenshots/09-configuracion-cuenta.jpg) |

![Modal de Información Personal](docs/screenshots/10-informacion-personal.png)

### Correo Corporativo OrionIA

| Bandeja de Entrada | Menú de Navegación del Usuario |
| :---: | :---: |
| ![Correo Corporativo](docs/screenshots/11-correo-corporativo.jpg) | ![Menú de Usuario en Correo](docs/screenshots/12-correo-menu-usuario.jpg) |

### Centro de Atención al Cliente (Asistente Virtual + Radicado de 11 Dígitos)

![Centro de Atención al Cliente](docs/screenshots/13-servicio-al-cliente.jpg)

### Tienda OrionIA y Plataforma de Planes

| Tienda de Productos y Multimoneda | Planes y Suscripciones |
| :---: | :---: |
| ![Tienda OrionIA](docs/screenshots/14-tienda-productos.jpg) | ![Plataforma de Planes](docs/screenshots/15-plataforma-planes.jpg) |

---

## 🏗️ Estructura del Proyecto

```text
ORIONIA/
├── backend/                          # API REST (Node.js + Express + PostgreSQL)
│   ├── src/
│   │   ├── config/                   # Conexión PostgreSQL (db.js) y scripts SQL
│   │   ├── controllers/              # Lógica de negocio por módulo
│   │   ├── middleware/               # Verificación JWT (auth.middleware.js)
│   │   ├── routes/                   # Definición de rutas Express
│   │   ├── app.js                    # Configuración de middlewares y endpoints
│   │   └── server.js                 # Arranque del servidor (puerto 8001 por defecto)
│   ├── uploads/                      # Carpeta local de adjuntos (ignorada en Git)
│   ├── .env.example                  # Plantilla de variables de entorno
│   ├── *.sql                         # Scripts de creación de tablas
│   └── package.json
│
├── novax/                            # Frontend SPA (React 19 + Vite 7)
│   ├── src/
│   │   ├── components/               # Selectores (idioma, divisa, ciudad, teléfono), KPIs, Splash, etc.
│   │   ├── contexts/                 # LanguageContext (ES/EN) y CartContext
│   │   ├── hooks/                    # useBackendConnection
│   │   ├── services/                 # Cliente API (api.js)
│   │   ├── Home/                     # Página de bienvenida
│   │   ├── Principal/                # Plataforma principal y planes
│   │   ├── Login/                    # Inicio de sesión y recuperación de contraseña
│   │   ├── Register/                 # Registro de usuarios
│   │   ├── perfil/                   # Perfil y configuración de cuenta
│   │   ├── Correo/                   # Bandeja de correo corporativo
│   │   ├── ConfigCorreo/             # Configuración de correo
│   │   ├── ServicioCliente/          # Asistente virtual e historial con radicado
│   │   ├── Carrito/                  # Tienda, favoritos y carrito
│   │   ├── descripcionproductos/     # Detalle de producto
│   │   ├── Pago/                     # Gestión de pagos
│   │   ├── PanelControl/             # Panel de control de productos y categorías
│   │   ├── Infraestructure/          # Vista de infraestructura
│   │   ├── NotFound/                 # Página 404
│   │   └── App.jsx                   # Enrutamiento principal
│   └── package.json
│
├── docs/
│   └── screenshots/                  # Capturas de pantalla del proyecto (15 imágenes)
├── .gitignore                        # Exclusión de node_modules, .env, logs y uploads
├── package.json                      # Scripts raíz para backend y frontend
└── README.md                         # Documentación principal
```

---

## 🌐 Rutas del Frontend

| Ruta | Módulo |
| :--- | :--- |
| `/` | Redirección automática a `/home` |
| `/home` | Página de bienvenida y estado de conexión |
| `/principal` | Plataforma principal, servicios y planes |
| `/login` | Inicio de sesión, 2FA y recuperación de contraseña |
| `/register` | Registro de nuevos usuarios |
| `/profile` | Perfil de usuario y configuración de cuenta |
| `/correo` | Correo corporativo OrionIA |
| `/ConfiguracionCorreo` | Configuración del correo corporativo |
| `/ServicioCliente` | Centro de atención al cliente (IA + radicado 11 dígitos) |
| `/store` | Tienda OrionIA (productos, favoritos, carrito) |
| `/descripcionproducto/:id` | Detalle de un producto específico |
| `/control` | Panel de control (gestión de productos y categorías) |
| `/pago` | Módulo de pagos |
| `/infrastructure` | Vista de infraestructura TI |
| `/splash` | Pantalla de bienvenida / carga |

---

## 🔌 Endpoints Principales de la API (`http://localhost:8001`)

| Prefijo | Descripción |
| :--- | :--- |
| `/api/test`, `/api/health` | Pruebas y estado de salud del servidor |
| `/api/register` | Registro de usuarios y verificación de correos |
| `/api/login` | Autenticación, verificación de sesión, historial y cierre |
| `/api/2fa` | Configuración, estado, verificación y desactivación de 2FA (TOTP) |
| `/api/pin-access` | Configuración y login mediante PIN |
| `/api/forgot-password` | Recuperación de contraseña con código por email/SMS |
| `/api/change-password` | Cambio autenticado de contraseña con verificación |
| `/api/session-expiration` | Configuración de cierre de sesión por inactividad |
| `/api/personal-info` | Perfil, información personal, correo y notificaciones |
| `/api/user/profile` | Consulta protegida de perfil rápido por JWT |
| `/api/user-panel-settings` | Preferencias del panel de usuario |
| `/api/correo` | Envío, lectura, contadores y papelera de correos |
| `/api/servicio-cliente` | Creación (con radicado de 11 dígitos), historial privado y eliminación |
| `/api/products`, `/api/categories` | Catálogo, creación y gestión de productos y categorías |
| `/api/cart` | Carrito de compras y favoritos por usuario |
| `/api/plan` | Consulta y actualización del plan del usuario |
| `/api/payment-method` | Gestión de métodos de pago |
| `/api/database` | Inicialización y verificación de tablas en PostgreSQL |

---

## 🛠️ Stack Tecnológico

**Frontend (`novax/`)**
- React 19 + React Router DOM 7
- Vite 7
- CSS3 modular con animaciones y tema oscuro corporativo
- Context API (`LanguageContext`, `CartContext`)
- ESLint 9

**Backend (`backend/`)**
- Node.js + Express 4
- PostgreSQL + `pg`
- Autenticación y seguridad: `jsonwebtoken`, `bcryptjs`, `speakeasy`, `otplib`, `qrcode`, `crypto-js`
- Carga de archivos: `multer`
- Comunicaciones: `nodemailer` (SMTP) y `twilio` (SMS)
- Utilidades: `cors`, `dotenv`, `morgan`

---

## 🚀 Instalación y Ejecución Local

### Requisitos previos
- **Node.js** v18 o superior
- **PostgreSQL** v12 o superior
- **npm**

### 1. Clonar el repositorio
```bash
git clone https://github.com/David-devstar/orionia.git
cd orionia
```

### 2. Instalar dependencias
Desde la raíz del proyecto:
```bash
npm run install:all
```
O manualmente:
```bash
cd backend && npm install
cd ../novax && npm install
```

### 3. Configurar variables de entorno
Copia la plantilla `backend/.env.example` a `backend/.env` y completa tus credenciales reales (el archivo `.env` está ignorado por Git para proteger tus secretos):
```bash
cp backend/.env.example backend/.env
```

### 4. Preparar la base de datos PostgreSQL
Crea la base de datos `novax_db` y ejecuta los scripts SQL ubicados en `backend/src/config/init.sql` y `backend/*.sql`.

Para la tabla `ServicioCliente`, asegúrate de que la columna `Radicado` sea de tipo `BIGINT` para soportar números aleatorios de 11 dígitos:
```sql
ALTER TABLE "ServicioCliente" ALTER COLUMN "Radicado" TYPE BIGINT;
```

### 5. Ejecutar backend y frontend
En una terminal (Backend en `http://localhost:8001`):
```bash
npm run dev:backend
```

En otra terminal (Frontend en `http://localhost:5173`):
```bash
npm run dev:frontend
```

---

## 🔒 Seguridad

- El archivo `.gitignore` excluye `node_modules/`, `.env`, logs de peticiones (`request_logs.txt`), reportes temporales y archivos subidos por usuarios (`backend/uploads/*`).
- Todas las credenciales de base de datos, JWT, SMTP y Twilio se gestionan exclusivamente mediante variables de entorno definidas en `backend/.env.example`.

---

## 📚 Documentación Técnica Adicional

- [Guía de implementación 2FA](2FA_IMPLEMENTATION_GUIDE.md)
- [Login 2FA con correo y contraseña](2FA_EMAIL_PASSWORD_LOGIN.md)
- [Resumen de acceso con PIN](PIN_IMPLEMENTATION_SUMMARY.md)
- [Guía completa de expiración de sesión](SESSION_EXPIRATION_COMPLETE_GUIDE.md)
- [Ejemplos de API para PIN](backend/PIN_API_EXAMPLES.md)

---

## 👨‍💻 Autor

**David Mauricio Neira Santamaría** — Fundador y CEO de **OrionIA**  
GitHub: [@David-devstar](https://github.com/David-devstar)
