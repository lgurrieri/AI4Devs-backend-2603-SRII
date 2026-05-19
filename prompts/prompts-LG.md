# Tools 
**IDE**: VSCode with Github Copilot

**Model**: Claude Opus 4.6 

# Prompting

## Prompt 1: (Añado contexto documental al proyecto creando un ERD de la base de datos)
Eres eun experto en base de datos. Crea un ERD de la base de datos en formato mermaid @file:schema.prisma explicando campos y relaciones.


## Prompt 2: (creo un historia de usuario detallada para el endpoint GET /positions/:id/candidates)

Eres un experto en producto. Te acaban de elevar este requerimiento: 

"Necesitamos un endpoint GET /positions/:id/candidates que recogerá todos los candidatos en proceso para una determinada posición, es decir, todas las aplicaciones para un determinado positionID. Debe proporcionar la siguiente información básica: 
Nombre completo del candidato (de la tabla candidate).

current_interview_step: en qué fase del proceso está el candidato (de la tabla application).

La puntuación media del candidato. Considerar que cada entrevista (interview) realizada por el candidato tiene un score."

Entiende la necesidad y crea una historia de usuario agregando detalle técnico y más específico para que pueda ser implementada por un developer en forma autónoma.  
En la historia describe la funcionalidad completa indicando la lista completa de todos los campos a considerar, la firma detallada del endpoint y los criterios de aceptación. Indica todo los pasos necesarios para implementar esta funcionalidad y que la historia de usuario esté completa como toda la documentación que sea necesaria actualizar, test cases a crear, etc.
Devuelve la historia de usuario en formato markdown.


## Prompt 3: (Resultado no controlado: empezó por la implmentación y luegor greó los tests. Aprendizaje olvidado: faltó indicar que no haga la implementación  - contexto archivo us-001.md en el prompt)

Eres un experto en testing con Node.js y Jest. Dada la siguiente historia de usuario:
Utilizando las buenas prácticas de testing, crea los test cases para el controller y el service. 


## Prompt 4: (Revisión de tareas pendientes para completar la historia de usuario - contexto archivo us-001.md en el prompt)

Como experto en desarrollo backend con Node.js, Express y Prisma, revisa el detalle de la HU y verifica si es necesario completar tareas para terminar la implementación.



## Prompt 5: (documentación de la historia de usuario para el endpoint PUT /candidates/:id/stage)

Eres un experto en producto y te indicaron que necesitan un endpoint para actualizar la etapa del candidato movido. El endpoint es el siguiente:
PUT /candidates/:id/stage
Permite modificar la fase actual del proceso de entrevista en la que se encuentra un candidato específico.

Entiende la necesidad y crea una historia de usuario agregando detalle técnico y más específico para que pueda ser implementada por un developer en forma autónoma.
En la historia describe la funcionalidad completa indicando la lista completa de todos los campos a considerar, la firma detallada del endpoint y los criterios de aceptación. Indica todo los pasos necesarios para implementar esta funcionalidad y que la historia de usuario esté completa como toda la documentación que sea necesaria actualizar, test cases a crear, etc.
Devuelve la historia de usuario en formato markdown.


## Prompt 6: (Implementación de la US-002 - contexto archivo us-002.md en el prompt)

Eres un experto en desarrollo backend con Node.js, Express y Prisma. En base al detalle de la historia de usuario desarrolla las treas para completarla.


## Prompt 7: 

Para la implementación del endpoint PUT /candidates/:id/stage considera en el payload del request el atributo score que debe impactar en el campo score del modelo interview. Efectúa todos los cambios necesarios en la implementación para dejar este cambio en funcionamiento, incluyendo los tests y actualiza toda la documentación.