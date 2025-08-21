.PHONY: all setup clean start start-opensearch stop build

PDF_DOC ?= src/documents/pdf-example.pdf
all: setup
setup: build start create-index add-document

build:
	npm run build
	@echo "🏗️  Build completed!"

start-opensearch:
	docker compose up -d
	@echo "🚀 Waiting for OpenSearch to start..."

stop:
	docker compose down
	@echo "🛑 Containers stopped"

clean: stop
	docker compose down -v
	rm -rf dist
	@echo "🧹 Cleanup complete"

create-index:
	npm run create-index

add-document:
	npm run add-pdf-document $(PDF_DOC)

dev:
	npm run devnpx
	@echo "🔧 Development server started"

start:
	npm run start
	@echo "🚀 Application started"
