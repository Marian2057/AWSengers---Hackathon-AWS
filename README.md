# AprendArg — Juegos didácticos con analítica e IA sobre AWS

Proyecto presentado en **Hackathon AWS desde cero** — Categoría: **Reto 3: Impacto Social**

## ¿Qué es AprendArg?
**AprendArg** es una plataforma web educativa con analítica territorial e Inteligencia Artificial (**Amazon Bedrock**) diseñada para ayudar a docentes, escuelas y autoridades de 5º a 7º grado a detectar dificultades de aprendizaje por comuna y acompañar paso a paso el refuerzo de contenidos escolares.

## El problema que resuelve
Escuelas y autoridades educativas suelen carecer de datos territoriales en tiempo real sobre dónde se concentran las dificultades en materias clave (como fracciones o comprensión lectora). AprendArg transforma las respuestas anónimas de juegos didácticos en métricas por grado y comuna, actividades de refuerzo diferenciadas y un informe pedagógico listo para actuar.
![El problema pedagógico en el aula](docs/problema.jpeg)

**AprendArg** resuelve esta brecha centralizando los registros del aula y generando en segundos métricas por curso/tema junto con orientación pedagógica personalizada para cada docente.

## Funcionalidades principales
- **Registro rápido de respuestas (`POST /respuestas`):** Captura anónima de las jugadas de los alumnos por materia, grado (5º a 7º), tema y comuna.
- **Métricas territoriales en tiempo real (`GET /metricas`):** Visualización de porcentajes de acierto y tiempos de respuesta desglosados por comuna para detectar zonas que requieren apoyo.
- **Informes pedagógicos con IA (`POST /informe`):** Generación automática de diagnósticos y estrategias concretas para el aula mediante Amazon Bedrock.
- **Refuerzos curriculares guiados (`POST /refuerzos`):** Generación de juegos de práctica alineados al diseño curricular para reforzar los temas con menor rendimiento.

## Arquitectura AWS
La infraestructura está desplegada en **AWS (`us-east-2` - Ohio)** bajo un enfoque 100% serverless e Infraestructura como Código (AWS SAM y CloudFormation):

![Arquitectura de la solución AprendArg en AWS](docs/Diagrama-AprendArg-Hackathon.jpeg)

### Componentes Principales
- **Frontend:** React + Vite (`frontend/`), alojado en **Amazon S3** privado y distribuido mediante **Amazon CloudFront** con Origin Access Control (`infra/frontend-hosting.yaml`).
- **Autenticación:** **Amazon Cognito** (`infra/cognito-panel.yaml`) para el acceso protegido al panel de docentes y autoridades.
- **API & Lógica Serverless:** **Amazon API Gateway** + **AWS Lambda** (Python 3.12) definidos en `template.yaml`:
  - `backend/functions/registrar` (`POST /respuestas`): registro y validación de datos del aula.
  - `backend/functions/metrics` (`GET /metricas`): cálculo y agregación de métricas por curso y tema.
  - `ia/informe` (`POST /informe`): generación automática de informes pedagógicos (fortalezas, dificultades y actividades sugeridas).
- **Base de Datos:** **Amazon DynamoDB** para almacenamiento de respuestas y resultados.
- **Inteligencia Artificial Generativa:** **Amazon Bedrock (Amazon Nova Lite)** como motor principal, con fallback automático resiliente hacia **Google Gemini API** ante límites de cuota (`ThrottlingException` / `AccessDeniedException`).
- **Observabilidad:** **Amazon CloudWatch** para logs y métricas de ejecución de las funciones Lambda.

## Estructura del Repositorio

```text
├── backend/
│   └── functions/
│       ├── metrics/          # Lambda para métricas y estadísticas del panel
│       └── registrar/        # Lambda para carga y validación de respuestas
├── docs/
│   ├── api.md                # Documentación de contratos y endpoints de la API
│   ├── arquitectura.jpeg     # Diagrama de arquitectura serverless en AWS
│   └── problema.png          # Infografía del problema pedagógico
├── frontend/
│   ├── src/
│   │   ├── data/             # Datos estáticos / mockups de soporte
│   │   ├── pages/            # Vistas principales del panel
│   │   ├── services/         # Clientes HTTP hacia API Gateway
│   │   ├── App.jsx
│   │   ├── auth.js           # Manejo de sesión con Cognito
│   │   └── RequiereLogin.jsx # Protección de rutas privadas
│   ├── .env.example
│   └── vite.config.js
├── ia/
│   └── informe/
│       └── app.py            # Lambda de diagnóstico pedagógico (Bedrock + fallback Gemini)
├── infra/
│   ├── cognito-panel.yaml    # Plantilla CloudFormation para User Pool de Cognito
│   └── frontend-hosting.yaml # Plantilla CloudFormation para S3 + CloudFront
├── scripts/
│   ├── deploy-cognito.sh     # Despliegue de autenticación
│   ├── deploy-frontend.sh    # Build y subida del frontend a S3/CloudFront
│   └── probar-api.sh         # Pruebas de integración contra los endpoints
│   ├── seed_datos.py         # Script para poblar DynamoDB con datos de ejemplo
└── template.yaml             # Plantilla principal AWS SAM (API Gateway, Lambdas, DynamoDB)

````

## Despliegue Rápido (AWS CloudShell / CLI)

### 1. Backend Serverless (SAM)
```bash
sam build
sam deploy --guided --region us-east

```

### 2. Autenticación y Frontend
````Bash
bash scripts/deploy-cognito.sh
bash scripts/deploy-frontend.sh
````

### 3. Carga de datos de prueba y verificación
````Bash
python3 seed_datos.py
bash scripts/probar-api.sh
````

## Documentación de la API
El detalle de los payloads de entrada, respuestas JSON y códigos de estado de cada endpoint se encuentra en docs/api.md.

## Vista Previa de la Aplicación
* Aplicación desplegada (CloudFront): https://d1n9h028wfr1pp.cloudfront.net
* Video de demostración: https://drive.google.com/file/d/1nth1GoS0CxxHjQhR6PsIVZNYZey5LdD5/view?usp=sharing.

| Panel de Métricas Territoriales | Informe Pedagógico Generado con IA |
| :---: | :---: |
| ![Panel de métricas por comuna y grado](docs/panel-metricas.jpeg) | ![Informe pedagógico generado con IA](docs/informe-ia.jpeg) 

## Equipo
AWSengers — Hackathon CódigoFacilito + AWS (Región us-east-2)

|
