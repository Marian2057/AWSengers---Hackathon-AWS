# AprendArg — Acompañamiento educativo inteligente con AWS

> Proyecto presentado en **Hackathon AWS desde cero** — Categoría: **Reto 3: Impacto Social**

## ¿Qué es AprendUp?
**AprendArg** es una plataforma web educativa asistida por Inteligencia Artificial (**Amazon Bedrock**) diseñada para ayudar a docentes y estudiantes de **5º a 7º grado** a detectar dificultades de aprendizaje a tiempo y acompañar paso a paso el refuerzo de contenidos escolares.

## El problema que resuelve
En el aula, muchos estudiantes arrastran dificultades en temas clave (como fracciones o comprensión lectora) sin que el docente cuente con el tiempo suficiente para analizar evaluación por evaluación y preparar refuerzos diferenciados. **AprendArg** transforma las respuestas de clase en métricas claras, actividades guiadas paso a paso y un informe pedagógico listo para actuar.

## Funcionalidades principales
- **Registro rápido de evaluaciones (`POST /respuestas`):** Carga ágil de respuestas por curso, materia y tema.
- **Métricas del aula en tiempo real (`GET /metricas`):** Detección automática de porcentajes de acierto y temas que requieren apoyo.
- **Refuerzos curriculares guiados (`GET /refuerzos`):** Propuestas de acompañamiento paso a paso alineadas al diseño curricular para no dejar a ningún estudiante atrás.
- **Informes pedagógicos con IA (`POST /informe`):** Generación automática de diagnósticos y recomendaciones accionables mediante **Amazon Bedrock**.

## Arquitectura AWS
- **Frontend:** Aplicación web responsiva alojada en **Amazon S3 + CloudFront**.
- **Backend Serverless:** **Amazon API Gateway** + **AWS Lambda** (Python).
- **Base de datos:** **Amazon DynamoDB** para el almacenamiento de respuestas y métricas por curso.
- **IA Generativa:** **Amazon Bedrock** para la síntesis pedagógica y sugerencias de refuerzo.
