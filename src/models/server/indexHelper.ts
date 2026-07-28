import {databases} from "./config";

export async function waitForAttribute(
    databaseId: string,
    collectionId: string,
    key: string
) {
    while (true) {
        const attribute: any = await databases.getAttribute(databaseId, collectionId, key);
        if (attribute.status === "available") return;
        if (attribute.status === "failed") {
            throw new Error(`Attribute "${key}" failed to create in collection "${collectionId}"`);
        }
        await new Promise(resolve => setTimeout(resolve, 500));
    }
};