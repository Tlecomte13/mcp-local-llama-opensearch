import {Config} from "./src/config/Iconfig.js";
import {OpenSearchClientService} from "./src/services/OpenSearchClientService.js";
import {LlamaModelService} from "./src/services/LlamaModelService.js";
import {McpServerConfig} from "./src/services/McpServerConfig.js";
import yaml from 'js-yaml';
import fs from 'fs';

const config = yaml.load(fs.readFileSync('./src/config/config.yaml', 'utf8')) as Config;

/**
 * Main function to start the MCP server with OpenSearch and Llama model services.
 * It initializes the OpenSearch client and the Llama model service, then starts the server.
 */
async function main() {
    const openSearchService = new OpenSearchClientService(process.env.URL_OPENSEARCH_HOST || 'http://localhost:9200');

    const modelService = new LlamaModelService(
        config.models.name,
        config.models.folder_path
    );

    const server = new McpServerConfig(modelService, config.models.name, openSearchService);
    await server.start();
}

main().catch(console.error);
