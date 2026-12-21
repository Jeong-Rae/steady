GRADLE := apps/backend/gradlew -p apps/backend
PNPM := pnpm --dir apps/frontend

.PHONY: backend-build backend-run fe\:build fe\:dev fe\:serve \
	app\:build app\:dev app\:serve engine\:build engine\:dev engine\:serve

backend-build:
	$(GRADLE) build

backend-run:
	$(GRADLE) --parallel --max-workers=2 :engine:dev :service:dev

fe\:build:
	$(PNPM) run build

fe\:dev:
	$(PNPM) run dev

fe\:serve:
	$(PNPM) run serve

app\:build:
	$(GRADLE) :service:build

app\:dev:
	$(GRADLE) :service:dev

app\:serve:
	$(GRADLE) :service:serve

engine\:build:
	$(GRADLE) :engine:build

engine\:dev:
	$(GRADLE) :engine:dev

engine\:serve:
	$(GRADLE) :engine:serve
