import { prisma } from "@/prisma/client";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";


interface Params{
    params: {id: string}
}

const updateIssueSchema = z.object({
    title: z.string().min(1).max(255).optional(),
    description: z.string().min(1).optional()
})
export async function GET(request: NextRequest, {params}: Params){
    try {
        const issueId = parseInt(params.id)

        if (isNaN(issueId)) {
            return NextResponse.json({error: "Invalid Issue ID"}, { status: 400 })
        }


        const issue = await prisma.issueTracker.findUnique({
            where: { id: issueId },
        });

        if (!issue) {
            return NextResponse.json({error: "Issue not found"}, { status: 404 })
        }


        return NextResponse.json(issue, { status: 200 });
    } catch (error) {
        console.log(error);
        return NextResponse.json({error: "Failed to fetch"}, { status: 500 });
    }
}

export async function PUT(request: NextRequest, {params}: Params){
    try {
        const issueId = parseInt(params.id, 10)
        if(isNaN(issueId)){
            return NextResponse.json({error: "Invalid ID"}, {status: 400})
        }


        const body = await request.json();
        const validation = updateIssueSchema.safeParse(body);
        if(!validation.success){
            return NextResponse.json(validation.error, {status: 400})
        }
        const updatedIssue = await prisma.issueTracker.update({
            where: {id: issueId}, data: validation.data
        })

        return NextResponse.json(updatedIssue, {status: 200})


    } catch (error) {
        console.log("Error updating issue", error);
        
        if ((error as any).code === "P2025"){
            return NextResponse.json({error: "Issue not found"}, { status: 500 })
        }
        return NextResponse.json({error: "Failed to update issue"}, {status: 500})
    }
}

export async function DELETE(request: NextRequest, {params}: Params) {
    try {
        const issueId = parseInt(params.id, 10);
        if (isNaN(issueId)) {
            return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
        }

        await prisma.issueTracker.delete({
            where: { id: issueId },
        });

        return NextResponse.json({ message: "Issue deleted successfully" }, { status: 200 });
    } catch (error) {
        console.log("Error deleting issue", error);

        if ((error as any).code === "P2025") {
            return NextResponse.json({ error: "Issue not found" }, { status: 404 });
        }

        return NextResponse.json({ error: "Failed to delete issue" }, { status: 500 });
    }
}