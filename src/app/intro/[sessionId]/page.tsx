import { IntroClient } from "./IntroClient";

export default async function IntroPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  return <IntroClient sessionIdParam={sessionId} />;
}

