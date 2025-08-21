# MCP LOCAL MODEL TOOL OPENSEARCH

It's a modular platform for document processing, semantic search, and embedding using OpenSearch and Llama models. It enables PDF indexing, vector search, and custom AI-powered document analysis.

## Features
- Index PDF documents into OpenSearch
- Generate embeddings using Llama models
- Fast semantic search over indexed documents
- Modular service architecture (TypeScript)
- Easy setup with Docker and Makefile

## Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [npm](https://www.npmjs.com/)
- [Docker](https://www.docker.com/) & [Docker Compose](https://docs.docker.com/compose/)

## Installation
1. **Clone the repository:**
   ```bash
   git clone <repo-url>
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure the project:**
   - Edit `src/config/config.yaml` to set OpenSearch and model parameters as needed.

## Usage
### Start OpenSearch and Build the Project
Use the provided Makefile for common tasks:

- **Build the project:**
  ```bash
  make build
  ```
- **Start OpenSearch:**
  ```bash
  make start-opensearch
  ```
- **Create index in OpenSearch:**
  ```bash
  make create-index
  ```
- **Add a PDF document:**
  ```bash
  make add-document PDF_DOC=src/documents/yourfile.pdf
  ```
- **Start the application:**
  ```bash
  make start
  ```
- **Development mode:**
  ```bash
  make dev
  ```
- **Clean up (remove containers and build files):**
  ```bash
  make clean
  ```

### Manual Script Usage
- `src/scripts/create-index.ts`: Creates the OpenSearch index.
- `src/scripts/add-pdf-document.ts`: Adds a PDF to the index (requires path argument).

## Download Models
To use Llama models for embedding and semantic search, you need to download the required `.gguf` model files from Hugging Face or other trusted sources.

**Important:**
- You need **two types of models**:
  1. **Embedding model**: Used to generate vector representations of your documents for the vector database (OpenSearch).
  2. **Main model**: Used for inference, semantic search, or other AI tasks.

1. Visit [Hugging Face](https://huggingface.co/) and search for the desired Llama models (e.g., Llama-3-8B for inference, Llama-3-8B-embedding for embeddings).
2. Download the `.gguf` files (examples: `Llama-3-8B-fixed-special-embedding-Q8_0.gguf` for embeddings, `Llama-3.2-3B-Instruct-Q8_0.gguf` for inference).
3. Place the downloaded files in the `src/embedding/` (for embedding models) and `src/models/` (for main models) directories of the project.

Example command to download a model using `wget`:
```bash
wget https://huggingface.co/your-model-repo/Llama-3-8B-fixed-special-embedding-Q8_0.gguf -O src/embedding/Llama-3-8B-fixed-special-embedding-Q8_0.gguf
wget https://huggingface.co/your-model-repo/Llama-3.2-3B-Instruct-Q8_0.gguf -O src/models/Llama-3.2-3B-Instruct-Q8_0.gguf
```

Make sure the model paths in your `src/config/config.yaml` match the locations of your downloaded files.

## Project Structure
- `src/config/` — Configuration files
- `src/documents/` — Example and user PDF files
- `src/embedding/` — Llama model files for embeddings
- `src/scripts/` — Indexing and document import scripts
- `src/services/` — Core TypeScript services (OpenSearch, Llama, etc.)
- `test/data/` — Test documents and outputs

## Configuration
Edit `src/config/config.yaml` to set:
- OpenSearch host, port, credentials
- Model paths and parameters
- Index settings

## Troubleshooting
- **OpenSearch does not start:**
  - Check Docker installation and permissions
  - Use `docker compose logs` for details
- **Build errors:**
  - Ensure Node.js and npm versions are compatible
  - Run `npm install` again if dependencies are missing
- **PDF not indexed:**
  - Verify PDF path and permissions
  - Check logs for errors in `add-pdf-document.ts`

## Model Inspector Usage
To inspect and debug your models, you can use the Model Context Protocol Inspector:

### Run Inspector with STDIO
Use the following command to start the inspector with STDIO:
```bash
npx @modelcontextprotocol/inspector
```

### Important Warning
Depending on your model size and your computer's performance, you **must increase the `requestTimeout` value** in configuration MCP inspector. For large models or slower machines, set a higher value (e.g., 60000 ms or more) to avoid timeout errors during requests.

Example:
```yaml
requestTimeout: 60000
```

## License
This project is licensed under the MIT License.

## Credits
- OpenSearch
- Llama models
- All contributors
