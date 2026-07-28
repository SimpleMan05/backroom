import {Permission, DatabasesIndexType } from "node-appwrite";

import {db, commentCollection} from "../name";
import {databases} from "./config";

export default async function createCommentCollections() {
    //create collection
    await databases.createCollection(db, commentCollection, commentCollection, [
        Permission.read("any"),
        Permission.read("users"),
        Permission.create("users"),
        Permission.update("users"),
        Permission.delete("users")
    ])
    console.log("comment collection created successfully");

    //creating attributes & Indexes
    await Promise.all([
        
        databases.createEnumAttribute(db, commentCollection, "type", ["question","answer"], true),
        databases.createStringAttribute(db, commentCollection, "content", 1000, true),
        databases.createStringAttribute(db, commentCollection, "authorId", 50, true),
        databases.createStringAttribute(db, commentCollection, "typeid", 50, true),
    ]);
    console.log("Comment Attribute created successfully");
}