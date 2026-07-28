import {Permission, DatabasesIndexType } from "node-appwrite";

import {db, voteCollection} from "../name";
import {databases} from "./config";

export default async function createVoteCollections() {
    //create collection
    await databases.createCollection(db, voteCollection, voteCollection, [
        Permission.read("any"),         //others can READ
        Permission.read("users"),       //user can perform CRUD
        Permission.create("users"),
        Permission.update("users"),
        Permission.delete("users")
    ])
    console.log("answer collection created successfully");

    //creating attributes
    await Promise.all([
        
        databases.createStringAttribute(db, voteCollection, "votedById", 50, true),
        databases.createStringAttribute(db, voteCollection, "typeid", 50, true),
        databases.createEnumAttribute(db, voteCollection, "type", ["question", "answer"], true),
        databases.createEnumAttribute(db, voteCollection, "voteStatus", ["upvoted", "downvoted"], true),
    ]);
    console.log("Answer Attribute created successfully");
}