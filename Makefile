GRADLE := apps/backend/gradlew -p apps/backend

.PHONY: backend-build backend-run

backend-build:
	$(GRADLE) build

.PHONY: verify
verify: backend-build
	pnpm --dir apps/frontend install --frozen-lockfile
	pnpm --dir apps/frontend run build

backend-run:
	$(GRADLE) --parallel --max-workers=2 :engine:bootRun :service:bootRun
