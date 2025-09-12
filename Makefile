.PHONY: web-install web-dev web-build web-lint web-test api-build api-test api-run api-lint all test

web-install:
	cd library-web && npm install

web-dev:
	cd library-web && npm run dev

web-build:
	cd library-web && npm run build

web-lint:
	cd library-web && npm run lint

web-test:
	cd library-web && npm test

api-build:
	$(MAKE) -C library-service build

api-test:
	$(MAKE) -C library-service test

api-run:
	$(MAKE) -C library-service run

api-lint:
	$(MAKE) -C library-service lint

all: web-build api-build

test: web-test api-test
