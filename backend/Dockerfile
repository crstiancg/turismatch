# Imagen del backend. Contexto: la carpeta backend/.
# Los tests no corren aquí (los de integración necesitan Docker): los corre la CI.

FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
# Tope de memoria del build: el servidor es compartido.
ENV MAVEN_OPTS="-Xmx1g"
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src src
RUN mvn -B -q -DskipTests package && mv target/*.jar /src/app.jar

FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system --uid 1001 turismomach
COPY --from=build /src/app.jar app.jar
# Datos de prueba: solo se cargan con el perfil "demo" (ADR-0013). Con otro perfil, la carpeta no se lee.
COPY datos-demo datos-demo
USER turismomach
EXPOSE 8080
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 -XX:+ExitOnOutOfMemoryError"
ENTRYPOINT ["java", "-jar", "app.jar"]
