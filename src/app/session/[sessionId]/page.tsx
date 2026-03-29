import { SessionClient } from "./SessionClient";

export default async function SessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  return <SessionClient sessionIdParam={sessionId} />;
}
