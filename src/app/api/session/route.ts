import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    
    // Basic validation of required payload fields for Merge Team
    const requiredFields = [
      'student_id', 'session_id', 'chapter_id', 'timestamp', 
      'session_status', 'correct_answers', 'wrong_answers', 
      'questions_attempted', 'total_questions', 'retry_count', 
      'hints_used', 'total_hints_embedded', 'time_spent_seconds', 
      'topic_completion_ratio'
    ];

    for (const field of requiredFields) {
      if (payload[field] === undefined) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` }, 
          { status: 400 }
        );
      }
    }

    // In a production app, we would save this to a database (e.g. SQLite/PostgreSQL)
    // or forward it to the actual Merge Team webhook.
    // For this demonstration, we just log it and return success.
    console.log("=== MERGE TEAM PAYLOAD RECEIVED ===");
    console.log(JSON.stringify(payload, null, 2));
    console.log("===================================");

    return NextResponse.json({ success: true, message: "Payload processed successfully." });
  } catch (error) {
    console.error("Failed to parse session payload", error);
    return NextResponse.json(
      { error: "Invalid JSON payload" }, 
      { status: 400 }
    );
  }
}
