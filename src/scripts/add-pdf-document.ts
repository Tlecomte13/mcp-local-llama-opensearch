import {LlamaCppEmbeddings} from "@langchain/community/embeddings/llama_cpp";
import {RecursiveCharacterTextSplitter} from "langchain/text_splitter";
import pdfParse from 'pdf-parse';
import {LlamaModelService} from "../services/LlamaModelService.js";
import {OpenSearchClientService} from "../services/OpenSearchClientService.js";
import yaml from 'js-yaml';
import fs from 'fs';
import {Config} from "../config/Iconfig.js";

const config = yaml.load(fs.readFileSync('./src/config/config.yaml', 'utf8')) as Config;

export interface Metadata {
    chunkNumber: number;
    totalChunks: number;
    content: string;
}

/**
 * PdfProcessor is a class that processes PDF files, extracts text,
 * splits the text into chunks, generates embeddings for each chunk,
 * and indexes the chunks into an OpenSearch index.
 * It uses the LlamaCppEmbeddings for generating embeddings and
 * OpenSearchClientService for indexing the documents.
 */
class PdfProcessor {
    private readonly modelPath: string
    private readonly expectedDimension: number
    private readonly splitter: RecursiveCharacterTextSplitter
    private readonly openSearchClient: OpenSearchClientService
    private readonly LlamaModelService: LlamaModelService
    private originalPdfText: string | null = null
    private embeddings: LlamaCppEmbeddings | null = null
    private originalPdfBuffer: Buffer | null = null

    /**
     * Constructor for PdfProcessor.
     * @param modelPath - Path to the Llama model for generating embeddings.
     * @param expectedDimension - Expected dimension of the embeddings.
     * @param chunkSize - Size of each text chunk.
     * @param chunkOverlap - Overlap size between chunks.
     */
    constructor(modelPath: string, expectedDimension: number, chunkSize: number, chunkOverlap: number) {
        this.modelPath = modelPath
        this.expectedDimension = expectedDimension
        this.openSearchClient = new OpenSearchClientService(process.env.URL_OPENSEARCH_HOST || 'http://localhost:9200')
        this.LlamaModelService = new LlamaModelService(config.models.name, config.models.folder_path)
        this.splitter = new RecursiveCharacterTextSplitter({
            chunkSize,
            chunkOverlap,
            separators: ["\n\n", "\n", " ", ""]
        })
    }

    /**
     * Processes a single chunk of text, generates its embedding,
     * and indexes it into OpenSearch.
     * @param chunk - The text chunk to process.
     * @param index - The index of the chunk in the original document.
     * @param totalChunks - Total number of chunks in the document.
     */
    private async processChunk(chunk: any, index: number, totalChunks: number): Promise<void> {
        if (!this.embeddings || !this.originalPdfText) {
            throw new Error("Embeddings or PDF text not initialized")
        }

        const rawEmbedding = await this.LlamaModelService.createEmbedding(chunk.pageContent)
        const normalizedEmbedding = this.normalizeVector(rawEmbedding, this.expectedDimension)

        const metadata: Metadata = {
            chunkNumber: index + 1,
            totalChunks,
            content: chunk.pageContent,
        }

        await this.openSearchClient.indexDocument(config.opensearch.index_name, this.originalPdfText, normalizedEmbedding, metadata)
    }

    /**
     * Processes the content of a PDF file, splits it into chunks,
     * generates embeddings for each chunk, and indexes them.
     * @param pdfData - The parsed PDF data containing text.
     */
    private async processPdfContent(pdfData: any): Promise<void> {
        this.originalPdfText = pdfData.text
        const chunks = await this.splitter.createDocuments([pdfData.text])

        if (!this.embeddings) {
            this.embeddings = await LlamaCppEmbeddings.initialize({
                modelPath: this.modelPath,
            });
        }

        for (let i = 0; i < chunks.length; i++) {
            try {
                await this.processChunk(chunks[i], i, chunks.length);
            } catch (error) {
                console.error(`❌ Error processing chunk ${i + 1}/${chunks.length}:`, error)
            }
        }
    }

    /**
     * Reads a PDF file, extracts its text, and processes the content.
     * @param pdfPath - Path to the PDF file.
     */
    public async processPdfFile(pdfPath: string): Promise<void> {
        try {
            this.originalPdfBuffer = fs.readFileSync(pdfPath)
            const pdfData = await pdfParse(this.originalPdfBuffer)
            await this.processPdfContent(pdfData)
        } catch (error) {
            console.error('📁 File reading error:', error)
            throw error
        }
    }

    /**
     * Normalizes a vector to the expected dimension by either truncating or scaling it.
     * If the vector is shorter than the expected dimension, it will be scaled.
     * If it is longer, it will be truncated.
     * @param vector - The input vector to normalize.
     * @param targetSize - The target size for the normalized vector.
     */
    private normalizeVector(vector: number[], targetSize: number): number[] {
        if (vector.length === targetSize) {
            return vector
        }
        const result = new Array(targetSize)
        const scale = vector.length / targetSize

        for (let i = 0; i < targetSize; i++) {
            result[i] = vector[Math.floor(i * scale)]
        }

        return result;
    }
}

/**
 * Main function to execute the PDF processing.
 * It reads the PDF file path from command line arguments,
 * initializes the PdfProcessor with the model path and expected embedding dimension,
 * and processes the PDF file.
 * @returns {Promise<void>}
 */
const main = async (): Promise<void> => {
    if (!process.argv[2]) {
        throw new Error('❌ PDF file path is required. Usage: node script.js <pdf-path>')
    }
    const pdfPath = process.argv[2]
    const modelPath = config.embeddings.folder_path
    const expectedDimension = config.embeddings.vector_dimension
    const chunkSize = config.chunking.size
    const chunkOverlap = config.chunking.overlap

    const processor = new PdfProcessor(modelPath, expectedDimension, chunkSize, chunkOverlap)
    await processor.processPdfFile(pdfPath)
}

main().then(() =>
    console.log('🎉 Process completed')
).catch(error => console.error('🚨 Main error:', error))
