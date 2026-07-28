import {Permission, DatabasesIndexType } from "node-appwrite";

import {db, questionCollection} from "../name";
import {databases} from "./config";

import {waitForAttribute} from "./indexHelper";


export default async function createQuestionCollections() {
    //create collection
    await databases.createCollection(db, questionCollection, questionCollection, [
        Permission.read("any"),
        Permission.read("users"),
        Permission.create("users"),
        Permission.update("users"),
        Permission.delete("users")
    ])
    console.log("question collection created successfully");

    //creating attributes
    await Promise.all([
        // createStringAttribute(databaseId, collectionId, key, size, required, xdefault?, array?, encrypt?)
        // - databaseId: the database identifier (db)
        // - collectionId: the collection identifier (questionCollection)
        // - key: attribute key/name ("title")
        // - size: maximum string length (100)
        // - required: whether the attribute is required (true)
        // - xdefault?: optional default value for the attribute
        // - array?: optional boolean to make the attribute an array
        // - encrypt?: optional boolean to store the attribute encrypted
        databases.createStringAttribute(db, questionCollection, "title", 100, true),
        databases.createStringAttribute(db, questionCollection, "content", 1000, true),
        databases.createStringAttribute(db, questionCollection, "authorId", 50, true),
        databases.createStringAttribute(db, questionCollection, "tags", 50, true,undefined,true),
        databases.createStringAttribute(db, questionCollection, "attachmentId", 50,false),
    ]);
    console.log("Question Attribute created successfully");

     // wait for the specific attribute(s) the index depends on
    await Promise.all([
        waitForAttribute(db, questionCollection, "title"),
    ]);

    await Promise.all([
        databases.createIndex(db, questionCollection, "title", DatabasesIndexType.Fulltext, ["title"]),
        databases.createIndex(db, questionCollection, "content", DatabasesIndexType.Fulltext, ["content"]),
    ]);
    console.log("Question Indexes created successfully");

}