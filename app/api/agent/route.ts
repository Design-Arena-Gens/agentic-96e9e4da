import { NextResponse } from "next/server";
import { handleAgentTurn } from "@/lib/agent";
import { CallerProfile, ConversationItem } from "@/lib/types";

interface AgentRequestBody {
  message: string;
  conversation?: ConversationItem[];
  callId: string;
  caller?: CallerProfile;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AgentRequestBody;
    if (!body?.message) {
      return NextResponse.json({ error: "message is required" }, { status: 400 });
    }

    const agentAction = handleAgentTurn({
      message: body.message,
      conversation: body.conversation ?? []
    });

    const mergedProfile = {
      ...(body.caller ?? {}),
      ...(agentAction.capturedProfile ?? {})
    };

    return NextResponse.json({
      reply: agentAction.reply,
      intent: agentAction.intent,
      followUps: agentAction.followUps,
      appointmentAction: agentAction.appointmentAction,
      forwardToHuman: agentAction.forwardToHuman ?? false,
      capturedProfile: mergedProfile,
      summary: agentAction.summary
    });
  } catch (error) {
    console.error("[agent] error", error);
    return NextResponse.json({ error: "Internal agent error" }, { status: 500 });
  }
}
