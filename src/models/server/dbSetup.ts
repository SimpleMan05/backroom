import {db} from "../name";
import createAnswerCollections from "./answer.collection";
import createCommentCollections from "./comments.collection";
import createVoteCollections from "./vote.collection";
import createQuestionCollections from "./question.collection";
import {databases} from "./config";


export default async function getOrCreateDB() {
    try{
        await databases.get(db);
        console.log("Database already connected");
    }catch(error){
        try{
            await databases.create(db, db);
            console.log("Database created");
            //create collections
            await Promise.all([
                createQuestionCollections(),
                createAnswerCollections(),
                createCommentCollections(),
                createVoteCollections()
            ]);
            console.log("Collections created successfully");
            console.log("Database connected");
        }catch(error){
            console.log("ERROR creating database or collections: ",error);
        }
    }

    return databases;
}
