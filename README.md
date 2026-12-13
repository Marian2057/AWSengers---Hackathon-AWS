# AprendArg — Juegos didácticos con analítica e IA sobre AWS

Proyecto presentado en **Hackathon AWS desde cero** — Categoría: **Reto 3: Impacto Social**

## ¿Qué es AprendArg?
**AprendArg** es una plataforma web educativa con analítica territorial e Inteligencia Artificial (**Amazon Bedrock**) diseñada para ayudar a docentes, escuelas y autoridades de 5º a 7º grado a detectar dificultades de aprendizaje por comuna y acompañar paso a paso el refuerzo de contenidos escolares.

## El problema que resuelve
Escuelas y autoridades educativas suelen carecer de datos territoriales en tiempo real sobre dónde se concentran las dificultades en materias clave (como fracciones o comprensión lectora). AprendArg transforma las respuestas anónimas de juegos didácticos en métricas por grado y comuna, actividades de refuerzo diferenciadas y un informe pedagógico listo para actuar.

## Funcionalidades principales
- **Registro rápido de respuestas (`POST /respuestas`):** Captura anónima de las jugadas de los alumnos por materia, grado (5º a 7º), tema y comuna.
- **Métricas territoriales en tiempo real (`GET /metricas`):** Visualización de porcentajes de acierto y tiempos de respuesta desglosados por comuna para detectar zonas que requieren apoyo.
- **Informes pedagógicos con IA (`POST /informe`):** Generación automática de diagnósticos y estrategias concretas para el aula mediante Amazon Bedrock.
- **Refuerzos curriculares guiados (`POST /refuerzos`):** Generación de juegos de práctica alineados al diseño curricular para reforzar los temas con menor rendimiento.

## Arquitectura AWS
- **Frontend:** Aplicación web responsiva alojada en Amazon S3 + CloudFront.
- **Backend Serverless:** Amazon API Gateway + AWS Lambda (Python).
- **Base de datos:** Amazon DynamoDB para el almacenamiento de respuestas anónimas y métricas.
- **IA Generativa:** Amazon Bedrock para la síntesis pedagógica y creación de refuerzos.
## Arquitectura AWS
- **Frontend:** Aplicación web responsiva alojada en **Amazon S3 + CloudFront**.
- **Backend Serverless:** **Amazon API Gateway** + **AWS Lambda** (Python).
- **Base de datos:** **Amazon DynamoDB** para el almacenamiento de respuestas y métricas por curso.
- **IA Generativa:** **Amazon Bedrock** para la síntesis pedagógica y sugerencias de refuerzo.
