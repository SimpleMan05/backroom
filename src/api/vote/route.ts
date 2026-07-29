import { answerCollection, db, questionCollection, voteCollection } from "@/src/models/name";
import { databases,users } from "@/src/models/server/config";
import { UserPrefs } from "@/src/store/Auth";
import { NextRequest, NextResponse } from "next/server";
import { ID, Query } from "node-appwrite";

export async function POST(request:NextRequest){
    try{
        //grab the data
        const {votedById, voteStatus, type, typeId} = await request.json()
        
        //list document
        const response = await databases.listDocuments(db,voteCollection,
            [
                Query.equal("type",type),
                Query.equal("typeId", typeId),
                Query.equal("votedById", votedById),
            ]
        );

        //CASE 1: vote down, and we still clicked!
        if(response.documents.length > 0){
            //remove that vote
            await databases.deleteDocument(db, voteCollection, response.documents[0].$id)

            //decrease the reputation of author
            const QuestionOrAnswer = await databases.getDocument(
                db, 
                type === "question"?questionCollection:answerCollection,
                typeId
            )

            const authorPrefs = await users.getPrefs<UserPrefs>(QuestionOrAnswer.authorId)

            await users.updatePrefs<UserPrefs>(QuestionOrAnswer.
                authorId,{
                    reputation: response.documents[0].voteStatus === "upvoted"?
                    Number(authorPrefs.reputation)-1: Number(authorPrefs.reputation)+1
                }
            )
        }
        
        //CASE 2: previous vote doesnt exist or vote status is changed
        if(response.documents[0]?.voteStatus !== voteStatus){
            const data = await databases.createDocument(db,voteCollection, ID.unique(),{
                type,typeId,voteStatus, votedById
            });

            //Increase or decrease the reputation
            const QuestionOrAnswer = await databases.getDocument(
                db, 
                type === "question"?questionCollection:answerCollection,
                typeId
            )

            const authorPrefs = await users.getPrefs<UserPrefs>(QuestionOrAnswer.authorId)

            //if vote was present
            if(response.documents[0]){
                await users.updatePrefs<UserPrefs>(QuestionOrAnswer.authorId,{
                    reputation: //that means prev vote was "upvoted" & new value is "downvoted" so we have to decrease the reputation
                    response.documents[0].voteStatus === "upvoted"
                        ? Number(authorPrefs.reputation) - 1
                        : Number(authorPrefs.reputation) + 1,
                });
            }else{
                await users.updatePrefs<UserPrefs>(QuestionOrAnswer.authorId,{
                    reputation:
                    voteStatus === "upvoted"
                        ? Number(authorPrefs.reputation) + 1
                        : Number(authorPrefs.reputation) - 1,
                });

            }


        }

        const [upvotes,downvotes] = await Promise.all([
            databases.listDocuments(db, voteCollection,
                [
                    Query.equal("type",type),
                    Query.equal("typeId",typeId),
                    Query.equal("voteStatus","upvoted"),
                    Query.equal("votedById",votedById),
                    Query.limit(1)
                ]
            ),
            databases.listDocuments(db, voteCollection,
                [
                    Query.equal("type",type),
                    Query.equal("typeId",typeId),
                    Query.equal("voteStatus","downvoted"),
                    Query.equal("votedById",votedById),
                    Query.limit(1)  // for optimization as we only need total
                ]
            )
        ])

        return NextResponse.json(
            {
                data:{
                    document: null,
                    voteResult: upvotes.total - downvotes.total
                },
                message:"vote handled"
            },
            {
                status:200
            }
        )

    }catch(error:any){
        return NextResponse.json(
            {
                error: error?.message || "Error in voting"
            },
            {
                status: error?.status || error?.code || 500
            }
        )
    }
}