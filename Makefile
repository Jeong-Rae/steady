ifeq ($(OS),Windows_NT)
APP_GRADLE := apps\backend\app\gradlew.bat -p apps/backend/app
ENGINE_GRADLE := apps\backend\engine\gradlew.bat -p apps/backend/engine
else
APP_GRADLE := apps/backend/app/gradlew -p apps/backend/app
ENGINE_GRADLE := apps/backend/engine/gradlew -p apps/backend/engine
endif
PNPM := pnpm --dir apps/frontend
RUN_SERVICES := node apps/frontend/run-services.mjs

.PHONY: backend-build backend-run fe\:build fe\:dev fe\:serve \
	be-app\:build be-app\:dev be-app\:serve \
	be-engine\:build be-engine\:dev be-engine\:serve app\:dev app\:serve

backend-build: be-app\:build be-engine\:build

.PHONY: verify
verify: backend-build
	pnpm --dir apps/frontend install --frozen-lockfile
	pnpm --dir apps/frontend run build

backend-run:
ifneq ($(wildcard apps/frontend/node_modules/concurrently/package.json),)
	$(RUN_SERVICES) "$(APP_GRADLE) dev" "$(ENGINE_GRADLE) dev"
else
	$(MAKE) -j2 be-app:dev be-engine:dev
endif

fe\:build:
	$(PNPM) run build

fe\:dev:
	$(PNPM) run dev

fe\:serve:
	$(PNPM) run serve

be-app\:build:
	$(APP_GRADLE) build

be-app\:dev:
	$(APP_GRADLE) dev

be-app\:serve:
	$(APP_GRADLE) serve

be-engine\:build:
	$(ENGINE_GRADLE) build

be-engine\:dev:
	$(ENGINE_GRADLE) dev

be-engine\:serve:
	$(ENGINE_GRADLE) serve

app\:dev:
	$(RUN_SERVICES) "$(APP_GRADLE) dev" "$(ENGINE_GRADLE) dev" "$(PNPM) run dev"

app\:serve: fe\:build
	$(RUN_SERVICES) "$(APP_GRADLE) serve" "$(ENGINE_GRADLE) serve" "$(PNPM) run serve"
