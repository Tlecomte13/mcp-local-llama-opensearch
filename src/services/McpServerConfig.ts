import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import {StdioServerTransport} from "@modelcontextprotocol/sdk/server/stdio.js";
import {Config} from "../config/Iconfig.js";
import {z} from "zod";
import {OpenSearchClientService} from "../services/OpenSearchClientService.js";
import {LlamaModelService} from "./LlamaModelService.js";
import yaml from 'js-yaml';
import fs from 'fs';

const config = yaml.load(fs.readFileSync('./src/config/config.yaml', 'utf8')) as Config;

/**
 * McpServerConfig is a configuration class for setting up an MCP server with a local model tool.
 * It registers a tool that processes a prompt by generating an embedding, searching for similar documents
 * in OpenSearch, and generating a response using the local model.
 */
export class McpServerConfig {
    private readonly server: McpServer;
    private readonly modelService: LlamaModelService;
    private readonly openSearchService: OpenSearchClientService;
    private readonly indexName: string;

    /**
     * Constructor for McpServerConfig.
     * @param modelService - Service to interact with the local model.
     * @param modelName - Name of the local model to be used.
     * @param openSearchService - Service to interact with OpenSearch for document retrieval.
     * @param indexName - Name of the OpenSearch index to search in (default is 'documents-vector').
     */
    constructor(modelService: LlamaModelService, modelName: string, openSearchService: OpenSearchClientService, indexName = config.opensearch.index_name) {
        this.server = new McpServer({
            name: "MCP Local Model Tool",
            description: "A server that provides a local model tool for generating responses based on OpenSearch results.",
            version: "1.0.0"
        });
        this.modelService = modelService;
        this.openSearchService = openSearchService;
        this.indexName = indexName;

        this.registerModelTool(modelName);
    }

    /**
     * Registers a tool with the MCP server that uses the local model to generate responses based on OpenSearch results.
     * @param modelName - The name of the local model to be used in the tool.
     */
    private registerModelTool(modelName: string): void {
        this.server.registerTool(modelName, {
            title: `${modelName} Local Tool`,
            description: `Generates a response with local ${modelName}`,
            inputSchema: {prompt: z.string()}
        }, async ({prompt}) => {
            const embedding = await this.modelService.createEmbedding(prompt);
            const results = await this.openSearchService.searchSimilar(this.indexName, embedding, config.opensearch.knn.value);

            const ragPrompt = `
                You are an AI assistant. Please respond based on the following context:
                ${results.join("\n\n")}
                
                Question: ${prompt}
                Answer:
            `;

            const response = await this.modelService.generateResponse(ragPrompt);

            return {
                content: [{type: "text", text: response}]
            };
        });
    }

    /**
     * Starts the MCP server and listens for incoming messages.
     */
    async start(): Promise<void> {
        const transport = new StdioServerTransport();
        console.log("Starting MCP server...");
        await this.server.connect(transport);
        console.log("MCP server is running. Waiting for messages...");
    }
}
