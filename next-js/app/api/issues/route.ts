import { prisma } from "@/prisma/client";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";

const createIssueSchema = z.object({
  title: z.string().min(5).max(255),
  description: z.string().min(1)
});

export async function POST(request: NextRequest) {
    try {
       const body = await request.json();

  // Validate input
  const validation = createIssueSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(validation.error.format(), { status: 400 });
  }

  // Save to database
  const newIssue = await prisma.issueTracker.create({
    data: {
      title: body.title,
      description: body.description
    }
  });

  return NextResponse.json(newIssue, { status: 201 });
 
    } catch (error) {
        console.log("Error creating Issue:", error);
        return NextResponse.json({error: 'Internal Server error'},
            {status: 500})
    }
}


export async function GET() {
    try {
        const issues = await prisma.issueTracker.findMany({
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(issues, { status: 200 });
    } catch (error) {
        console.log("Error fetching data:", error);
        return NextResponse.json({ error: "Failed fetching issues" }, { status: 500 });
    }
}

