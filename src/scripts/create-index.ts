import { OpenSearchClientService } from '../services/OpenSearchClientService.js';
import yaml from 'js-yaml';
import fs from 'fs';
import {Config} from "../config/Iconfig.js";

const config = yaml.load(fs.readFileSync('./src/config/config.yaml', 'utf8')) as Config;

interface IndexSettings {
    indexName: string;
    dimension: number;
}

/**
 * Main function to create an OpenSearch index with KNN vector support.
 * It reads the configuration from a YAML file, initializes the OpenSearch client,
 * and creates an index with the specified settings.
 * If the index creation fails, it logs the error and exits the process.
 * @returns {Promise<void>}
 */
async function main(): Promise<void> {
    try {
        const configIndex: IndexSettings = {
            indexName: config.opensearch.index_name,
            dimension: config.embeddings.vector_dimension
        };

        const clientService = new OpenSearchClientService(process.env.URL_OPENSEARCH_HOST || 'http://localhost:9200');
        await clientService.createIndex(configIndex.indexName, configIndex.dimension);
        console.log('✅ Index created successfully');
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.error('❌ Error while creating index:', error.message);
        } else {
            console.error('⚠️ An unknown error occurred');
        }
        process.exit(1);
    }
}

main().then(() =>
    console.log('🎉 Process completed')
);
