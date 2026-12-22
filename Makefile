GRADLE := apps/backend/gradlew -p apps/backend
PNPM := pnpm --dir apps/frontend

.PHONY: backend-build backend-run fe\:build fe\:dev fe\:serve \
	be-app\:build be-app\:dev be-app\:serve \
	be-engine\:build be-engine\:dev be-engine\:serve app\:dev app\:serve

backend-build:
	$(GRADLE) build

.PHONY: verify
verify: backend-build
	pnpm --dir apps/frontend install --frozen-lockfile
	pnpm --dir apps/frontend run build

backend-run:
	$(GRADLE) --parallel --max-workers=2 :engine:dev :service:dev

fe\:build:
	$(PNPM) run build

fe\:dev:
	$(PNPM) run dev

fe\:serve:
	$(PNPM) run serve

be-app\:build:
	$(GRADLE) :service:build

be-app\:dev:
	$(GRADLE) :service:dev

be-app\:serve:
	$(GRADLE) :service:serve

be-engine\:build:
	$(GRADLE) :engine:build

be-engine\:dev:
	$(GRADLE) :engine:dev

be-engine\:serve:
	$(GRADLE) :engine:serve

app\:dev:
	$(MAKE) -j3 fe:dev be-app:dev be-engine:dev

app\:serve: fe\:build
	$(MAKE) -j3 fe:serve be-app:serve be-engine:serve
