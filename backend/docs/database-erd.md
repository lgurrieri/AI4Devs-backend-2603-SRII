Aquí tienes el ERD en formato Mermaid basado en el schema de Prisma:

```mermaid
erDiagram
    Candidate {
        int id PK "Autoincremental"
        varchar firstName "Nombre (max 100)"
        varchar lastName "Apellido (max 100)"
        varchar email UK "Email único (max 255)"
        varchar phone "Teléfono opcional (max 15)"
        varchar address "Dirección opcional (max 100)"
    }

    Education {
        int id PK "Autoincremental"
        varchar institution "Institución (max 100)"
        varchar title "Título obtenido (max 250)"
        datetime startDate "Fecha inicio"
        datetime endDate "Fecha fin (opcional)"
        int candidateId FK "Referencia a Candidate"
    }

    WorkExperience {
        int id PK "Autoincremental"
        varchar company "Empresa (max 100)"
        varchar position "Cargo (max 100)"
        varchar description "Descripción opcional (max 200)"
        datetime startDate "Fecha inicio"
        datetime endDate "Fecha fin (opcional)"
        int candidateId FK "Referencia a Candidate"
    }

    Resume {
        int id PK "Autoincremental"
        varchar filePath "Ruta del archivo (max 500)"
        varchar fileType "Tipo de archivo (max 50)"
        datetime uploadDate "Fecha de carga"
        int candidateId FK "Referencia a Candidate"
    }

    Company {
        int id PK "Autoincremental"
        string name UK "Nombre único de la empresa"
    }

    Employee {
        int id PK "Autoincremental"
        int companyId FK "Referencia a Company"
        string name "Nombre del empleado"
        string email UK "Email único"
        string role "Rol en la empresa"
        boolean isActive "Activo (default true)"
    }

    InterviewType {
        int id PK "Autoincremental"
        string name "Nombre del tipo"
        string description "Descripción opcional"
    }

    InterviewFlow {
        int id PK "Autoincremental"
        string description "Descripción opcional"
    }

    InterviewStep {
        int id PK "Autoincremental"
        int interviewFlowId FK "Referencia a InterviewFlow"
        int interviewTypeId FK "Referencia a InterviewType"
        string name "Nombre del paso"
        int orderIndex "Orden del paso en el flujo"
    }

    Position {
        int id PK "Autoincremental"
        int companyId FK "Referencia a Company"
        int interviewFlowId FK "Referencia a InterviewFlow"
        string title "Título del puesto"
        string description "Descripción"
        string status "Estado (default Draft)"
        boolean isVisible "Visible (default false)"
        string location "Ubicación"
        string jobDescription "Descripción del trabajo"
        string requirements "Requisitos (opcional)"
        string responsibilities "Responsabilidades (opcional)"
        float salaryMin "Salario mínimo (opcional)"
        float salaryMax "Salario máximo (opcional)"
        string employmentType "Tipo empleo (opcional)"
        string benefits "Beneficios (opcional)"
        string companyDescription "Desc. empresa (opcional)"
        datetime applicationDeadline "Fecha límite (opcional)"
        string contactInfo "Contacto (opcional)"
    }

    Application {
        int id PK "Autoincremental"
        int positionId FK "Referencia a Position"
        int candidateId FK "Referencia a Candidate"
        datetime applicationDate "Fecha de postulación"
        int currentInterviewStep FK "Paso actual de entrevista"
        string notes "Notas (opcional)"
    }

    Interview {
        int id PK "Autoincremental"
        int applicationId FK "Referencia a Application"
        int interviewStepId FK "Referencia a InterviewStep"
        int employeeId FK "Referencia a Employee"
        datetime interviewDate "Fecha de entrevista"
        string result "Resultado (opcional)"
        int score "Puntuación (opcional)"
        string notes "Notas (opcional)"
    }

    %% Relaciones
    Candidate ||--o{ Education : "tiene muchas"
    Candidate ||--o{ WorkExperience : "tiene muchas"
    Candidate ||--o{ Resume : "tiene muchos"
    Candidate ||--o{ Application : "tiene muchas"

    Company ||--o{ Employee : "tiene muchos"
    Company ||--o{ Position : "tiene muchas"

    InterviewFlow ||--o{ InterviewStep : "contiene muchos"
    InterviewFlow ||--o{ Position : "define flujo de"

    InterviewType ||--o{ InterviewStep : "clasifica muchos"

    InterviewStep ||--o{ Application : "paso actual de"
    InterviewStep ||--o{ Interview : "pertenece a"

    Position ||--o{ Application : "recibe muchas"

    Application ||--o{ Interview : "tiene muchas"

    Employee ||--o{ Interview : "realiza muchas"
```

## Resumen de relaciones

| Relación | Cardinalidad | Descripción |
|---|---|---|
| **Candidate → Education** | 1:N | Un candidato puede tener múltiples registros de educación |
| **Candidate → WorkExperience** | 1:N | Un candidato puede tener múltiples experiencias laborales |
| **Candidate → Resume** | 1:N | Un candidato puede subir múltiples CVs |
| **Candidate → Application** | 1:N | Un candidato puede postularse a múltiples posiciones |
| **Company → Employee** | 1:N | Una empresa tiene muchos empleados (reclutadores/entrevistadores) |
| **Company → Position** | 1:N | Una empresa publica muchas posiciones |
| **InterviewFlow → InterviewStep** | 1:N | Un flujo de entrevista define varios pasos secuenciales |
| **InterviewFlow → Position** | 1:N | Un flujo se reutiliza en múltiples posiciones |
| **InterviewType → InterviewStep** | 1:N | Un tipo de entrevista (técnica, RRHH, etc.) se usa en varios pasos |
| **InterviewStep → Application** | 1:N | Un paso de entrevista es el paso actual de varias aplicaciones |
| **Position → Application** | 1:N | Una posición recibe múltiples postulaciones |
| **Application → Interview** | 1:N | Una postulación genera múltiples entrevistas (una por paso) |
| **Employee → Interview** | 1:N | Un empleado conduce múltiples entrevistas |

## Flujo principal del dominio

1. Una **Company** crea **Positions** con un **InterviewFlow** asociado
2. El **InterviewFlow** define **InterviewSteps** ordenados, cada uno con un **InterviewType**
3. Un **Candidate** (con su educación, experiencia y CVs) crea una **Application** para una **Position**
4. La **Application** rastrea en qué **InterviewStep** se encuentra el candidato
5. Cada **Interview** registra la evaluación de un **Employee** sobre una **Application** en un paso específico