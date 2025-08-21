import {LlamaCppEmbeddings} from "@langchain/community/embeddings/llama_cpp";
import { getLlama, LlamaChatSession } from "node-llama-cpp";
import path from "path";

/**
 * LlamaModelService provides methods to interact with a Llama model for generating responses and creating embeddings.
 * It uses the node-llama-cpp library to load the model and perform operations.
 */
export class LlamaModelService {
    private readonly modelName: string;
    private readonly modelPath: string;

    /**
     * Constructor for LlamaModelService.
     * @param modelName - The name of the model to be used.
     * @param folderPath - The folder path where the model is located.
     */
    constructor(modelName: string, folderPath: string) {
        this.modelName = modelName;
        this.modelPath = path.join('src', folderPath, modelName);
    }

    /**
     * Generates a response based on the provided prompt using the Llama model.
     * @param prompt - The input prompt for which a response is to be generated.
     * @returns A promise that resolves to the generated response string.
     */
    async generateResponse(prompt: string): Promise<string> {
        // See error to see in MCP INSPECTOR
        console.error(`Load model ${this.modelName}...`);
        const llama = await getLlama();
        const model = await llama.loadModel({ modelPath: this.modelPath });
        console.error("model loaded...");

        const context = await model.createContext();
        const session = new LlamaChatSession({
            contextSequence: context.getSequence()
        });

        return session.prompt(prompt);
    }

    /**
     * Creates an embedding for the provided text using the Llama model.
     * @param text - The input text for which an embedding is to be created.
     * @returns A promise that resolves to an array of numbers representing the embedding.
     */
    async createEmbedding(text: string): Promise<number[]> {
        const embedding = await LlamaCppEmbeddings.initialize({
            modelPath: this.modelPath,
        });

        const rawEmbedding = await embedding.embedQuery(text);

        return rawEmbedding;
    }

}
