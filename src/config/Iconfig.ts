export interface Config {
    opensearch: {
        index_name: string,
        knn: {
            value: number,
            algo_param: {
                ef_search: number;
            };
        };
        method: {
            name: string;
            space_type: string;
            engine: string;
            parameters: {
                ef_construction: number;
                m: number;
            };
        };
    };
    chunking: {
        size: number;
        overlap: number;
    };
    models: {
        folder_path: string;
        name: string;
    };
    embeddings: {
        folder_path: string;
        vector_dimension: number;
    };
}
