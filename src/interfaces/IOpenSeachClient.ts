import {Metadata} from "../scripts/add-pdf-document.js";

export interface IOpenSearchClient {
    createIndex(indexName: string, dimension: number): Promise<void>;
    indexDocument(indexName: string, content: string, embedding: Number[], metadata: Metadata): Promise<void>;
    searchSimilar(indexName: string, queryVector: number[], k?: number): Promise<string[]>;
}
