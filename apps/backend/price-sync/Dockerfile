FROM eclipse-temurin:25-jre
COPY price-sync.jar /app/price-sync.jar
ENTRYPOINT ["java", "-jar", "/app/price-sync.jar"]
CMD ["storage", "sync"]
