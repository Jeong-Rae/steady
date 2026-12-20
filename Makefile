GRADLE := apps/backend/gradlew -p apps/backend

.PHONY: backend-build backend-run

backend-build:
	$(GRADLE) build

backend-run:
	$(GRADLE) --parallel --max-workers=2 :engine:bootRun :service:bootRun
